from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
import json

from backend.database import get_db
from backend import crud
from backend.routers.auth import require_admin

router = APIRouter()

@router.get("/export/json")
def export_json(db: Session = Depends(get_db), admin=Depends(require_admin)):
    members = crud.get_members(db, limit=9999)
    data = []
    for m in members:
        data.append({
            "id": m.id,
            "full_name": m.full_name,
            "birth_name": m.birth_name,
            "gender": m.gender,
            "status": m.status,
            "birth_date": m.birth_date,
            "death_date": m.death_date,
            "birth_place": m.birth_place,
            "address": m.address,
            "occupation": m.occupation,
            "generation": m.generation,
            "father_id": m.father_id,
            "mother_id": m.mother_id,
            "spouse_id": m.spouse_id,
            "biography": m.biography,
        })
    content = json.dumps(data, ensure_ascii=False, indent=2)
    return StreamingResponse(
        BytesIO(content.encode("utf-8")),
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=giapha_export.json"}
    )
