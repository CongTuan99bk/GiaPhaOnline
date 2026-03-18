from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas
from backend.routers.auth import require_admin

router = APIRouter()

@router.get("/")
def list_donations(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return crud.get_donations(db, skip, limit)

@router.post("/")
def create_donation(donation: schemas.DonationCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    return crud.create_donation(db, donation)

@router.put("/{donation_id}/verify")
def verify(donation_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    d = crud.verify_donation(db, donation_id)
    if not d:
        raise HTTPException(status_code=404)
    return d

@router.delete("/{donation_id}")
def delete_donation(donation_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    crud.delete_donation(db, donation_id)
    return {"ok": True}
