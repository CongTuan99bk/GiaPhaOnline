from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Optional, List
import uvicorn
import os
import sys

# Add parent to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import get_db, engine, Base
from backend.models import *
from backend.routers import auth, members, news, events, donations, settings, family
from backend import crud

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gia Phả Đại Việt", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "frontend/static")), name="static")
app.mount("/uploads", StaticFiles(directory=os.path.join(BASE_DIR, "uploads")), name="uploads")

templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "frontend/templates"))

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(members.router, prefix="/api/members", tags=["members"])
app.include_router(news.router, prefix="/api/news", tags=["news"])
app.include_router(events.router, prefix="/api/events", tags=["events"])
app.include_router(donations.router, prefix="/api/donations", tags=["donations"])
app.include_router(settings.router, prefix="/api/settings", tags=["settings"])
app.include_router(family.router, prefix="/api/family", tags=["family"])

@app.get("/{full_path:path}", response_class=HTMLResponse)
async def serve_spa(request: Request, full_path: str):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

if __name__ == "__main__":
    # Initialize default admin
    from backend.database import SessionLocal
    db = SessionLocal()
    crud.init_default_data(db)
    db.close()
    
    print("\n" + "="*50)
    print("  🌳 WEBSITE GIA PHẢ ĐẠI VIỆT")
    print("="*50)
    print("  🌐 Địa chỉ: http://localhost:8000")
    print("  👤 Admin:   admin / admin123")
    print("="*50 + "\n")
    
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=False)
