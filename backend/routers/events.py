from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, date

from backend.database import get_db
from backend import crud, schemas
from backend.routers.auth import require_admin

router = APIRouter()

@router.get("/")
def list_events(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return crud.get_events(db, skip, limit)

@router.get("/upcoming")
def upcoming_events(days: int = 30, db: Session = Depends(get_db)):
    events = crud.get_events(db, limit=200)
    today = date.today()
    upcoming = []
    for e in events:
        try:
            parts = e.event_date.split("-")
            if len(parts) == 3:
                event_date = date(today.year, int(parts[1]), int(parts[2]))
                if event_date < today:
                    event_date = date(today.year + 1, int(parts[1]), int(parts[2]))
                diff = (event_date - today).days
                if 0 <= diff <= days:
                    d = e.__dict__.copy()
                    d.pop('_sa_instance_state', None)
                    d['days_until'] = diff
                    d['this_year_date'] = event_date.isoformat()
                    upcoming.append(d)
        except:
            pass
    upcoming.sort(key=lambda x: x['days_until'])
    return upcoming

@router.post("/")
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    return crud.create_event(db, event)

@router.put("/{event_id}")
def update_event(event_id: int, event: schemas.EventCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    db_event = db.query(__import__('backend.models', fromlist=['Event']).Event).filter_by(id=event_id).first()
    if not db_event:
        raise HTTPException(status_code=404)
    for k, v in event.dict().items():
        setattr(db_event, k, v)
    db.commit()
    db.refresh(db_event)
    return db_event

@router.delete("/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    crud.delete_event(db, event_id)
    return {"ok": True}
