from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
import os, shutil, uuid, json

from backend.database import get_db
from backend import crud
from backend.routers.auth import require_admin

router = APIRouter()
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

@router.get("/")
def get_settings(db: Session = Depends(get_db)):
    return crud.get_settings(db)

@router.put("/")
def update_settings(data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    for key, value in data.items():
        crud.update_setting(db, key, str(value))
    return crud.get_settings(db)

@router.post("/upload-image")
def upload_image(file: UploadFile = File(...), admin=Depends(require_admin)):
    upload_dir = os.path.join(BASE_DIR, "uploads", "site")
    os.makedirs(upload_dir, exist_ok=True)
    ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    with open(os.path.join(upload_dir, filename), "wb") as f:
        shutil.copyfileobj(file.file, f)
    return {"url": f"/uploads/site/{filename}"}

@router.post("/upload-banner")
def upload_banner(file: UploadFile = File(...), db: Session = Depends(get_db), admin=Depends(require_admin)):
    """Upload một ảnh banner mới, thêm vào danh sách banners"""
    upload_dir = os.path.join(BASE_DIR, "uploads", "banners")
    os.makedirs(upload_dir, exist_ok=True)
    ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    with open(os.path.join(upload_dir, filename), "wb") as f:
        shutil.copyfileobj(file.file, f)
    url = f"/uploads/banners/{filename}"
    # Load existing banners list
    s = crud.get_settings(db)
    banners = json.loads(s.get("banners", "[]") or "[]")
    banners.append(url)
    crud.update_setting(db, "banners", json.dumps(banners))
    return {"url": url, "banners": banners}

@router.delete("/banner")
def delete_banner(data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    """Xóa một banner theo URL"""
    url = data.get("url", "")
    s = crud.get_settings(db)
    banners = json.loads(s.get("banners", "[]") or "[]")
    banners = [b for b in banners if b != url]
    crud.update_setting(db, "banners", json.dumps(banners))
    # Xóa file vật lý nếu là file upload của mình
    if url.startswith("/uploads/banners/"):
        filepath = os.path.join(BASE_DIR, url.lstrip("/"))
        if os.path.exists(filepath):
            os.remove(filepath)
    return {"banners": banners}

@router.post("/upload-qr")
def upload_qr(file: UploadFile = File(...), db: Session = Depends(get_db), admin=Depends(require_admin)):
    """Upload ảnh QR code tài khoản ngân hàng"""
    upload_dir = os.path.join(BASE_DIR, "uploads", "site")
    os.makedirs(upload_dir, exist_ok=True)
    ext = os.path.splitext(file.filename)[1]
    filename = f"qr_{uuid.uuid4()}{ext}"
    with open(os.path.join(upload_dir, filename), "wb") as f:
        shutil.copyfileobj(file.file, f)
    url = f"/uploads/site/{filename}"
    crud.update_setting(db, "bank_qr", url)
    return {"url": url}

@router.delete("/qr")
def delete_qr(db: Session = Depends(get_db), admin=Depends(require_admin)):
    """Xóa ảnh QR"""
    s = crud.get_settings(db)
    old_url = s.get("bank_qr", "")
    if old_url and old_url.startswith("/uploads/site/"):
        filepath = os.path.join(BASE_DIR, old_url.lstrip("/"))
        if os.path.exists(filepath):
            os.remove(filepath)
    crud.update_setting(db, "bank_qr", "")
    return {"ok": True}
