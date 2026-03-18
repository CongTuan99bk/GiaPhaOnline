"""
Entry point for the Gia Pha Dai Viet application.
Run this file to start the server.
"""
import os
import sys

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.database import SessionLocal, engine, Base
from backend import models, crud
import uvicorn

if __name__ == "__main__":
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Init default data
    db = SessionLocal()
    try:
        crud.init_default_data(db)
    finally:
        db.close()
    
    print("\n" + "="*50)
    print("  🌳 WEBSITE GIA PHẢ ĐẠI VIỆT")
    print("="*50)
    print("  🌐 Địa chỉ: http://localhost:8000")
    print("  👤 Admin:   admin / admin123")
    print("  📁 Dữ liệu: ./data/giapha.db")
    print("="*50 + "\n")
    
    import webbrowser
    import threading
    def open_browser():
        import time
        time.sleep(1.5)
        webbrowser.open('http://localhost:8000')
    threading.Thread(target=open_browser, daemon=True).start()
    
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False
    )
