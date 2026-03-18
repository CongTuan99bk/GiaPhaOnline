from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
import os, shutil, uuid

from backend.database import get_db
from backend import crud, schemas
from backend.routers.auth import get_current_user, require_admin

router = APIRouter()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads", "avatars")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/", response_model=List[schemas.MemberOut])
def list_members(skip: int = 0, limit: int = 200, search: str = None, db: Session = Depends(get_db)):
    return crud.get_members(db, skip, limit, search)

@router.get("/tree")
def family_tree(db: Session = Depends(get_db)):
    return crud.get_family_tree(db)

@router.get("/stats")
def statistics(db: Session = Depends(get_db)):
    return crud.get_statistics(db)

@router.get("/{member_id}", response_model=schemas.MemberOut)
def get_member(member_id: int, db: Session = Depends(get_db)):
    m = crud.get_member(db, member_id)
    if not m:
        raise HTTPException(status_code=404, detail="Không tìm thấy thành viên")
    return m

@router.post("/", response_model=schemas.MemberOut)
def create_member(member: schemas.MemberCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    return crud.create_member(db, member)

@router.put("/{member_id}", response_model=schemas.MemberOut)
def update_member(member_id: int, member: schemas.MemberUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    m = crud.update_member(db, member_id, member)
    if not m:
        raise HTTPException(status_code=404, detail="Không tìm thấy")
    return m

@router.delete("/{member_id}")
def delete_member(member_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    crud.delete_member(db, member_id)
    return {"ok": True}

@router.post("/{member_id}/avatar")
def upload_avatar(member_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), admin=Depends(require_admin)):
    m = crud.get_member(db, member_id)
    if not m:
        raise HTTPException(status_code=404, detail="Không tìm thấy")
    ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)
    m.avatar = f"/uploads/avatars/{filename}"
    db.commit()
    return {"avatar": m.avatar}
