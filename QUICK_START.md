# 🚀 Quick Start Guide

## Khởi động nhanh trong 3 bước

### 1️⃣ Khởi động Python AI Service (Terminal 1)

```powershell
# Đảm bảo đang ở thư mục gốc d:\hocmay_utphoi
python main.py
```

Đợi đến khi thấy: `Uvicorn running on http://localhost:8000`

---

### 2️⃣ Khởi động Backend Express (Terminal 2)

```powershell
# Di chuyển vào thư mục backend
cd backend

# Cài đặt dependencies (chỉ cần làm 1 lần đầu tiên)
npm install

# Chạy server
npm start
```

Đợi đến khi thấy: `🚀 Server đang chạy tại: http://localhost:5000`

---

### 3️⃣ Khởi động Frontend React (Terminal 3)

```powershell
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies (chỉ cần làm 1 lần đầu tiên)
npm install

# Chạy React app
npm start
```

Trình duyệt sẽ tự động mở tại: `http://localhost:3000`

---

## ✅ Kiểm tra

Mở 3 terminal và đảm bảo thấy:

- ✅ **Terminal 1**: Python running on http://localhost:8000
- ✅ **Terminal 2**: Express server on http://localhost:5000
- ✅ **Terminal 3**: React app on http://localhost:3000

---

## 🎯 Sử dụng

1. Truy cập http://localhost:3000
2. Chọn ảnh X-quang phổi
3. Nhấn "Phân tích X-quang"
4. Xem kết quả!

---

## 🛑 Dừng ứng dụng

Nhấn `Ctrl + C` trong từng terminal để dừng từng service.

---

## 📞 Hỗ trợ

Nếu gặp lỗi, xem phần **Troubleshooting** trong `README.md`
