# 🏥 Ứng dụng Web Phân tích X-quang Phổi

Ứng dụng web sử dụng AI để phân tích ảnh X-quang phổi, phát hiện các vùng bất thường và cung cấp chẩn đoán chi tiết.

## 🎯 Tính năng

- ✅ Upload ảnh X-quang phổi (hỗ trợ kéo thả)
- 🔬 Phân tích tự động bằng AI
- 🖼️ Hiển thị ảnh gốc và ảnh đã khoanh vùng
- 📊 Thống kê chi tiết (độ tin cậy, diện tích ảnh hưởng, mức độ nghiêm trọng)
- 💊 Chẩn đoán và khuyến nghị
- 📱 Giao diện responsive, thân thiện với người dùng

## 🏗️ Kiến trúc Hệ thống (Microservice - BFF)

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Frontend  │────────>│  Backend (BFF)   │────────>│  Python AI      │
│   React.js  │         │  Node.js/Express │         │  FastAPI/Flask  │
│ :3000       │<────────│  :5000           │<────────│  :8000          │
└─────────────┘         └──────────────────┘         └─────────────────┘
```

### Components:

1. **Frontend (React.js)** - Port 3000
   - Giao diện người dùng
   - Upload và hiển thị kết quả

2. **Backend BFF (Node.js + Express)** - Port 5000
   - Nhận file upload từ React
   - Gọi API Python
   - Tạo mock statistics
   - Trả về kết quả cho Frontend

3. **AI Service (Python)** - Port 8000
   - Nhận ảnh và xử lý bằng AI
   - Trả về ảnh đã khoanh vùng

## 📁 Cấu trúc Dự án

```
hocmay_utphoi/
├── backend/                    # Node.js Backend (BFF)
│   ├── controllers/
│   │   └── analysisController.js    # Xử lý logic nghiệp vụ
│   ├── services/
│   │   └── pythonApiService.js      # Adapter Pattern - Gọi Python API
│   ├── server.js                    # Express server chính
│   ├── package.json
│   └── .gitignore
│
├── frontend/                   # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.js        # Component upload file
│   │   │   ├── FileUpload.css
│   │   │   ├── ResultDisplay.js     # Component hiển thị kết quả
│   │   │   └── ResultDisplay.css
│   │   ├── App.js                   # Main App component
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .gitignore
│
├── main.py                     # Python AI Service
├── best.pt                     # Model weights
└── README.md                   # Tài liệu này
```

## 🚀 Hướng dẫn Cài đặt và Chạy

### Yêu cầu hệ thống:

- Node.js v16+ và npm
- Python 3.8+
- Git

### Bước 1: Cài đặt Backend (Node.js)

```powershell
# Di chuyển vào thư mục backend
cd backend

# Cài đặt dependencies
npm install

# Chạy server (development mode)
npm run dev

# Hoặc chạy production mode
npm start
```

Backend sẽ chạy tại: **http://localhost:5000**

### Bước 2: Cài đặt Frontend (React)

Mở terminal mới:

```powershell
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install

# Chạy React app
npm start
```

Frontend sẽ tự động mở tại: **http://localhost:3000**

### Bước 3: Chạy Python AI Service

Mở terminal mới:

```powershell
# Đảm bảo đang ở thư mục gốc (hocmay_utphoi)
# Cài đặt dependencies Python (nếu chưa có)
pip install fastapi uvicorn pillow torch torchvision

# Chạy Python service
python main.py
```

Python AI Service sẽ chạy tại: **http://localhost:8000**

## 📝 Cách sử dụng

1. **Mở trình duyệt** và truy cập http://localhost:3000

2. **Upload ảnh X-quang**:
   - Click vào nút "Chọn file từ máy tính"
   - Hoặc kéo thả file ảnh vào vùng drop zone

3. **Nhấn nút "Phân tích X-quang"**

4. **Xem kết quả**:
   - Ảnh gốc và ảnh đã phân tích
   - Thống kê chi tiết
   - Chẩn đoán và khuyến nghị

5. **Phân tích ảnh mới**: Nhấn nút "Phân tích ảnh mới"

## 🔧 API Endpoints

### Backend API (Port 5000)

#### POST `/api/analyze`
Phân tích ảnh X-quang

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `file` (image file)

**Response:**
```json
{
  "success": true,
  "data": {
    "analyzedImage": "data:image/png;base64,...",
    "statistics": {
      "reportID": "RPT-1234567890-123",
      "confidenceScore": "87.52%",
      "affectedAreaPercent": "15%",
      "severity": "MEDIUM",
      "diagnosis": "...",
      "detectedConditions": [...],
      "recommendations": [...]
    },
    "metadata": {
      "originalFileName": "xray.jpg",
      "processedAt": "2025-11-13T10:30:00.000Z",
      "fileSize": "256.50 KB"
    }
  }
}
```

#### GET `/api/health`
Kiểm tra trạng thái server

**Response:**
```json
{
  "success": true,
  "service": "XRay Analysis Backend",
  "status": "running",
  "pythonApiStatus": "connected",
  "timestamp": "2025-11-13T10:30:00.000Z"
}
```

### Python API (Port 8000)

#### POST `/predict`
Nhận ảnh và trả về ảnh đã xử lý

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `file` (image file)

**Response:**
- Content-Type: `image/png`
- Body: Binary image data

## 🎨 Design Patterns được sử dụng

### 1. **Adapter Pattern** (pythonApiService.js)
- Che giấu sự phức tạp của việc gọi API Python
- Dễ dàng thay đổi implementation mà không ảnh hưởng Controller

### 2. **Controller-Service Pattern**
- **Controller** (`analysisController.js`): Xử lý HTTP request/response
- **Service** (`pythonApiService.js`): Xử lý business logic

### 3. **Component-Based Architecture** (React)
- `FileUpload`: Tái sử dụng được
- `ResultDisplay`: Độc lập, dễ maintain

## 🛠️ Công nghệ sử dụng

### Frontend:
- **React.js** - UI Library
- **Axios** - HTTP Client
- **CSS3** - Styling (Gradient, Animations)

### Backend:
- **Express.js** - Web Framework
- **Multer** - File Upload
- **CORS** - Cross-Origin Resource Sharing
- **Axios** - HTTP Client
- **Form-Data** - Multipart form data

### AI Service:
- **Python** - Programming Language
- **FastAPI/Flask** - Web Framework
- **PyTorch** - Deep Learning
- **Computer Vision** - Image Processing

## ⚠️ Lưu ý quan trọng

1. **Khởi động theo thứ tự**:
   - Python AI Service (8000)
   - Backend Express (5000)
   - Frontend React (3000)

2. **Kích thước file**: Giới hạn upload tối đa 10MB

3. **Timeout**: Xử lý ảnh có timeout 60 giây

4. **CORS**: Đã cấu hình cho localhost:3000

5. **Disclaimer**: Kết quả chỉ mang tính chất tham khảo, không thay thế chẩn đoán y khoa chuyên nghiệp

## 🐛 Troubleshooting

### Lỗi: "Không thể kết nối đến Python AI Service"
- Kiểm tra Python service đang chạy tại port 8000
- Chạy: `python main.py`

### Lỗi: "Không thể kết nối đến server"
- Kiểm tra Backend đang chạy tại port 5000
- Chạy: `cd backend && npm start`

### Lỗi: CORS
- Đảm bảo React chạy đúng port 3000
- Kiểm tra CORS config trong `backend/server.js`

### Port đã được sử dụng
```powershell
# Windows: Kill process trên port
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## 📊 Mock Statistics

Backend tự động tạo các thống kê giả lập:
- **Confidence Score**: 55% - 95% (random)
- **Affected Area**: 5% - 25% (random)
- **Severity**: LOW, MEDIUM, HIGH (dựa trên confidence & area)
- **Detected Conditions**: Opacity, Infiltration, Pneumonia Risk
- **Recommendations**: 3 khuyến nghị tự động

## 📄 License

MIT License - Tự do sử dụng cho mục đích học tập và nghiên cứu.

## 👨‍💻 Tác giả

Dự án được phát triển như một ứng dụng demo về Microservice Architecture và AI trong Y tế.

---

**⚕️ Lưu ý Y khoa**: Ứng dụng này chỉ dành cho mục đích học tập và nghiên cứu. Không sử dụng để thay thế chẩn đoán y khoa chuyên nghiệp.
