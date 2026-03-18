# 🌳 Website Gia Phả Đại Việt

Website quản lý gia phả dòng họ, chạy cục bộ trên máy tính Windows 10.

## 📋 Tính năng

- 🌳 **Phả đồ trực quan** - Xem cây gia phả dạng biểu đồ, zoom, kéo thả
- 👥 **Quản lý thành viên** - Thêm/sửa/xóa, upload ảnh, xem chi tiết
- 📅 **Sự kiện & Nhắc nhở** - Ngày giỗ, sinh nhật, kỷ niệm hằng năm
- 📰 **Tin tức & Bài viết** - Đăng bài về dòng họ, lịch sử
- 💰 **Đóng góp quỹ** - Ghi nhận và quản lý đóng góp
- 🗺️ **Định vị mộ phần** - Xem vị trí trên Google Maps
- 📊 **Thống kê** - Theo đời, giới tính, trạng thái
- 🔐 **Phân quyền** - Admin và người dùng thường
- ⚙️ **Cài đặt** - Tùy chỉnh tên, logo, thông tin liên hệ

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Windows 10
- Python 3.8 trở lên (tải tại python.org, nhớ tick "Add to PATH")

### Cách 1: Click đúp (Đơn giản nhất)
```
Click đúp vào file: start.bat
```
Trình duyệt sẽ tự động mở tại `http://localhost:8000`

### Cách 2: Thủ công
```bash
# Tạo môi trường ảo
python -m venv venv
venv\Scripts\activate

# Cài thư viện
pip install -r requirements.txt

# Chạy server
python run.py
```

## 🔑 Tài khoản mặc định

| Vai trò | Tên đăng nhập | Mật khẩu |
|---------|---------------|----------|
| Admin   | `admin`       | `admin123` |

> **Lưu ý:** Hãy đổi mật khẩu admin sau khi đăng nhập lần đầu!

## 📁 Cấu trúc thư mục

```
giapha/
├── backend/          # Code Python (FastAPI)
│   ├── main.py       # Ứng dụng chính
│   ├── models.py     # Cấu trúc database
│   ├── crud.py       # Thao tác database
│   └── routers/      # API endpoints
├── frontend/         # Giao diện web
│   ├── templates/    # HTML
│   └── static/       # CSS, JS
├── data/             # 📦 DỮ LIỆU (giapha.db)
├── uploads/          # 📸 ẢNH TẢI LÊN
├── run.py            # Khởi động server
├── start.bat         # Khởi động Windows
└── requirements.txt  # Thư viện Python
```

## 💾 Sao lưu dữ liệu

Toàn bộ dữ liệu nằm trong thư mục `data/giapha.db` và `uploads/`.
Chỉ cần copy 2 thư mục này để sao lưu.

## 🌐 Truy cập từ máy khác trong mạng LAN

Tìm địa chỉ IP máy chủ bằng lệnh `ipconfig`, sau đó truy cập:
`http://[IP-MAY-CHU]:8000`

Ví dụ: `http://192.168.1.100:8000`

## ❓ Hỗ trợ

Nếu gặp lỗi, kiểm tra:
1. Python đã được cài và thêm vào PATH chưa
2. Port 8000 có bị chặn bởi firewall không
3. Xem log lỗi trong cửa sổ terminal
