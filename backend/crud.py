from sqlalchemy.orm import Session
import bcrypt as _bcrypt
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
import re

from backend import models, schemas

SECRET_KEY = "giapha-dai-viet-secret-key-2024-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24 * 7  # 7 days



def hash_password(password: str) -> str:
    return _bcrypt.hashpw(password.encode(), _bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return _bcrypt.checkpw(plain.encode(), hashed.encode())

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def slugify(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[àáảãạăắặằẳẵâấầẩẫậ]', 'a', text)
    text = re.sub(r'[đ]', 'd', text)
    text = re.sub(r'[èéẻẽẹêếềểễệ]', 'e', text)
    text = re.sub(r'[ìíỉĩị]', 'i', text)
    text = re.sub(r'[òóỏõọôốồổỗộơớờởỡợ]', 'o', text)
    text = re.sub(r'[ùúủũụưứừửữự]', 'u', text)
    text = re.sub(r'[ỳýỷỹỵ]', 'y', text)
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    text = re.sub(r'\s+', '-', text.strip())
    return text + "-" + str(int(datetime.now().timestamp()))

# User CRUD
def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_users(db: Session, skip=0, limit=100):
    return db.query(models.User).offset(skip).limit(limit).all()

def create_user(db: Session, user: schemas.UserCreate, role: str = "user"):
    db_user = models.User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        hashed_password=hash_password(user.password),
        role=role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, username: str, password: str):
    user = get_user_by_username(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user

# Member CRUD
def get_members(db: Session, skip=0, limit=200, search: str = None):
    q = db.query(models.Member)
    if search:
        q = q.filter(models.Member.full_name.contains(search))
    return q.order_by(models.Member.generation, models.Member.id).offset(skip).limit(limit).all()

def get_member(db: Session, member_id: int):
    return db.query(models.Member).filter(models.Member.id == member_id).first()

def create_member(db: Session, member: schemas.MemberCreate):
    db_member = models.Member(**member.dict())
    db.add(db_member)
    db.commit()
    db.refresh(db_member)
    return db_member

def update_member(db: Session, member_id: int, member: schemas.MemberUpdate):
    db_member = get_member(db, member_id)
    if not db_member:
        return None
    for k, v in member.dict(exclude_unset=True).items():
        setattr(db_member, k, v)
    db.commit()
    db.refresh(db_member)
    return db_member

def delete_member(db: Session, member_id: int):
    db_member = get_member(db, member_id)
    if db_member:
        db.delete(db_member)
        db.commit()
    return db_member

def get_family_tree(db: Session):
    members = db.query(models.Member).all()
    result = []
    for m in members:
        children = db.query(models.Member).filter(
            (models.Member.father_id == m.id) | (models.Member.mother_id == m.id)
        ).all()
        result.append({
            "id": m.id,
            "name": m.full_name,
            "gender": m.gender,
            "status": m.status,
            "birth_date": m.birth_date,
            "death_date": m.death_date,
            "generation": m.generation,
            "avatar": m.avatar,
            "father_id": m.father_id,
            "mother_id": m.mother_id,
            "spouse_id": m.spouse_id,
            "occupation": m.occupation,
            "children": [c.id for c in children]
        })
    return result

def get_statistics(db: Session):
    total = db.query(models.Member).count()
    alive = db.query(models.Member).filter(models.Member.status == "alive").count()
    deceased = db.query(models.Member).filter(models.Member.status == "deceased").count()
    male = db.query(models.Member).filter(models.Member.gender == "male").count()
    female = db.query(models.Member).filter(models.Member.gender == "female").count()
    
    from sqlalchemy import func as sqlfunc
    gen_stats = db.query(models.Member.generation, sqlfunc.count(models.Member.id))\
        .group_by(models.Member.generation).all()
    
    total_donation = db.query(sqlfunc.sum(models.Donation.amount)).scalar() or 0
    news_count = db.query(models.News).count()
    event_count = db.query(models.Event).count()
    
    return {
        "total_members": total,
        "alive": alive,
        "deceased": deceased,
        "male": male,
        "female": female,
        "generations": [{"generation": g, "count": c} for g, c in gen_stats],
        "total_donation": total_donation,
        "news_count": news_count,
        "event_count": event_count
    }

# News CRUD
def get_news_list(db: Session, skip=0, limit=20, published_only=True):
    q = db.query(models.News)
    if published_only:
        q = q.filter(models.News.is_published == True)
    return q.order_by(models.News.created_at.desc()).offset(skip).limit(limit).all()

def get_news(db: Session, news_id: int):
    return db.query(models.News).filter(models.News.id == news_id).first()

def create_news(db: Session, news: schemas.NewsCreate, author_id: int):
    db_news = models.News(**news.dict(), slug=slugify(news.title), author_id=author_id)
    db.add(db_news)
    db.commit()
    db.refresh(db_news)
    return db_news

def update_news(db: Session, news_id: int, news: schemas.NewsUpdate):
    db_news = get_news(db, news_id)
    if not db_news:
        return None
    for k, v in news.dict(exclude_unset=True).items():
        setattr(db_news, k, v)
    db.commit()
    db.refresh(db_news)
    return db_news

def delete_news(db: Session, news_id: int):
    db_news = get_news(db, news_id)
    if db_news:
        db.delete(db_news)
        db.commit()

# Events CRUD
def get_events(db: Session, skip=0, limit=50):
    return db.query(models.Event).order_by(models.Event.event_date).offset(skip).limit(limit).all()

def create_event(db: Session, event: schemas.EventCreate):
    db_event = models.Event(**event.dict())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def delete_event(db: Session, event_id: int):
    db_event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if db_event:
        db.delete(db_event)
        db.commit()

# Donations CRUD
def get_donations(db: Session, skip=0, limit=50):
    return db.query(models.Donation).order_by(models.Donation.donation_date.desc()).offset(skip).limit(limit).all()

def create_donation(db: Session, donation: schemas.DonationCreate):
    db_don = models.Donation(**donation.dict())
    db.add(db_don)
    db.commit()
    db.refresh(db_don)
    return db_don

def verify_donation(db: Session, donation_id: int):
    db_don = db.query(models.Donation).filter(models.Donation.id == donation_id).first()
    if db_don:
        db_don.is_verified = True
        db.commit()
        db.refresh(db_don)
    return db_don

def delete_donation(db: Session, donation_id: int):
    db_don = db.query(models.Donation).filter(models.Donation.id == donation_id).first()
    if db_don:
        db.delete(db_don)
        db.commit()

# Settings
def get_settings(db: Session):
    settings = db.query(models.SiteSettings).all()
    return {s.key: s.value for s in settings}

def update_setting(db: Session, key: str, value: str):
    setting = db.query(models.SiteSettings).filter(models.SiteSettings.key == key).first()
    if setting:
        setting.value = value
    else:
        setting = models.SiteSettings(key=key, value=value)
        db.add(setting)
    db.commit()
    return setting

def init_default_data(db: Session):
    # Create admin if not exists
    admin = get_user_by_username(db, "admin")
    if not admin:
        admin = models.User(
            username="admin",
            email="admin@giapha.local",
            full_name="Quản Trị Viên",
            hashed_password=hash_password("admin123"),
            role="admin"
        )
        db.add(admin)
        db.commit()
        print("✅ Tạo tài khoản admin mặc định: admin / admin123")

    # Default settings
    defaults = {
        "site_name": "Gia Phả Họ Lê",
        "family_name": "Họ Lê Công",
        "description": "Trang web lưu giữ và phát huy truyền thống dòng họ Lê Công",
        "contact_email": "",
        "contact_phone": "",
        "address": "",
        "founded_year": "2024",
        "bank_name": "",
        "bank_account": "",
        "bank_holder": "",
        "logo": "",
        "banner": "",
    }
    for key, value in defaults.items():
        existing = db.query(models.SiteSettings).filter(models.SiteSettings.key == key).first()
        if not existing:
            db.add(models.SiteSettings(key=key, value=value))
    db.commit()
