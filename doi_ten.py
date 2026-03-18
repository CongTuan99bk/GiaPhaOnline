"""
Chạy script này để thay đổi tên website trong database mà không mất dữ liệu.
Cách dùng: python doi_ten.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.database import SessionLocal, engine, Base
from backend import models

Base.metadata.create_all(bind=engine)
db = SessionLocal()

print("\n========================================")
print("  CẬP NHẬT THÔNG TIN WEBSITE GIA PHẢ")
print("========================================")
print("(Nhấn Enter để giữ nguyên giá trị hiện tại)\n")

def get_current(key):
    s = db.query(models.SiteSettings).filter_by(key=key).first()
    return s.value if s else ""

def update(key, label):
    current = get_current(key)
    val = input(f"{label} [{current}]: ").strip()
    if val:
        s = db.query(models.SiteSettings).filter_by(key=key).first()
        if s:
            s.value = val
        else:
            db.add(models.SiteSettings(key=key, value=val))
        print(f"  ✅ Đã cập nhật: {val}")
    else:
        print(f"  → Giữ nguyên: {current}")

update("site_name",    "Tên website       ")
update("family_name",  "Tên dòng họ       ")
update("description",  "Mô tả ngắn        ")
update("contact_phone","Số điện thoại     ")
update("contact_email","Email liên hệ     ")
update("address",      "Địa chỉ           ")
update("founded_year", "Năm thành lập     ")
update("bank_name",    "Tên ngân hàng     ")
update("bank_account", "Số tài khoản      ")
update("bank_holder",  "Chủ tài khoản     ")

db.commit()
db.close()

print("\n✅ Lưu thành công! Khởi động lại server để thấy thay đổi.")
print("========================================\n")
