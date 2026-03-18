from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os, shutil, uuid

from backend.database import get_db
from backend import crud, schemas
from backend.routers.auth import get_current_user, require_admin

router = APIRouter()
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads", "news")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/", response_model=List[schemas.NewsOut])
def list_news(skip: int = 0, limit: int = 20, all: bool = False, db: Session = Depends(get_db)):
    return crud.get_news_list(db, skip, limit, published_only=not all)

@router.get("/{news_id}", response_model=schemas.NewsOut)
def get_news(news_id: int, db: Session = Depends(get_db)):
    n = crud.get_news(db, news_id)
    if not n:
        raise HTTPException(status_code=404, detail="Không tìm thấy")
    n.view_count += 1
    db.commit()
    db.refresh(n)
    return n

@router.post("/")
def create_news(news: schemas.NewsCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    return crud.create_news(db, news, admin.id)

@router.put("/{news_id}")
def update_news(news_id: int, news: schemas.NewsUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    n = crud.update_news(db, news_id, news)
    if not n:
        raise HTTPException(status_code=404)
    return n

@router.delete("/{news_id}")
def delete_news(news_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    crud.delete_news(db, news_id)
    return {"ok": True}

@router.post("/{news_id}/thumbnail")
def upload_thumbnail(news_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), admin=Depends(require_admin)):
    n = crud.get_news(db, news_id)
    if not n:
        raise HTTPException(status_code=404)
    ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    with open(os.path.join(UPLOAD_DIR, filename), "wb") as f:
        shutil.copyfileobj(file.file, f)
    n.thumbnail = f"/uploads/news/{filename}"
    db.commit()
    db.refresh(n)
    return {"thumbnail": n.thumbnail}
