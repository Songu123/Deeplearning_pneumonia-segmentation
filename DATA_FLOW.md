# Data Flow Diagram

## 📊 Luồng dữ liệu khi phân tích X-quang

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          USER INTERACTION                                │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 1. Chọn file ảnh
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React.js) :3000                            │
│                                                                           │
│  ┌────────────────┐                                                      │
│  │ FileUpload     │  ─── selectedFile ───>  ┌─────────────────┐         │
│  │ Component      │                          │   App.js        │         │
│  └────────────────┘                          │   (State Mgmt)  │         │
│                                               └─────────────────┘         │
│                                                       │                   │
│                                                       │ 2. onClick        │
│                                                       │    handleAnalyze()│
└───────────────────────────────────────────────────────┼───────────────────┘
                                                        │
                                    3. axios.post()     │
                                       FormData         │
                                       (file upload)    │
                                                        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│               BACKEND BFF (Express.js) :5000                             │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                        server.js                                 │    │
│  │  ┌──────────┐        ┌──────────┐         ┌──────────┐         │    │
│  │  │  CORS    │───────>│  Multer  │────────>│ Routes   │         │    │
│  │  │middleware│        │(upload)  │         │/api/*    │         │    │
│  │  └──────────┘        └──────────┘         └──────────┘         │    │
│  └─────────────────────────────────┼─────────────────────────────────┘  │
│                                     │                                    │
│                          4. req.file (Buffer)                            │
│                                     ▼                                    │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │            analysisController.js                                 │    │
│  │                                                                   │    │
│  │  • Validate file                                                 │    │
│  │  • Call pythonApiService                                         │    │
│  │  • Generate mockStats                                            │    │
│  │  • Return response                                               │    │
│  └──────────────────────────────┼───────────────────────────────────┘   │
│                                  │                                       │
│                       5. Call Service Layer                              │
│                                  ▼                                       │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │          pythonApiService.js (Adapter Pattern)                   │    │
│  │                                                                   │    │
│  │  • Create FormData                                               │    │
│  │  • axios.post to Python API                                      │    │
│  │  • Receive image buffer                                          │    │
│  │  • Return to Controller                                          │    │
│  └──────────────────────────────┼───────────────────────────────────┘   │
└──────────────────────────────────┼───────────────────────────────────────┘
                                   │
                   6. HTTP POST     │
                      FormData      │
                      (image file)  │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  PYTHON AI SERVICE :8000                                 │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      main.py                                     │    │
│  │                                                                   │    │
│  │  • Receive file                                                  │    │
│  │  • Load AI model (best.pt)                                       │    │
│  │  • Process image with AI                                         │    │
│  │  • Draw bounding boxes                                           │    │
│  │  • Return processed image                                        │    │
│  └──────────────────────────────┼───────────────────────────────────┘   │
└──────────────────────────────────┼───────────────────────────────────────┘
                                   │
                   7. Response      │
                      (Binary Image)│
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│               BACKEND BFF (Express.js) :5000                             │
│                                                                           │
│  pythonApiService receives Buffer                                        │
│                    │                                                     │
│                    ▼                                                     │
│  analysisController:                                                     │
│    • Convert Buffer to Base64                                            │
│    • Generate mockStats {                                                │
│        confidenceScore: "87.52%",                                        │
│        affectedAreaPercent: "15%",                                       │
│        severity: "MEDIUM",                                               │
│        diagnosis: "...",                                                 │
│        detectedConditions: [...],                                        │
│        recommendations: [...]                                            │
│      }                                                                   │
│    • Create response JSON                                                │
│                    │                                                     │
└────────────────────┼─────────────────────────────────────────────────────┘
                     │
     8. JSON Response│
        {success, data}                                                      
                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React.js) :3000                            │
│                                                                           │
│  App.js receives response                                                │
│    │                                                                     │
│    ▼                                                                     │
│  setAnalysisResult(response.data)                                        │
│    │                                                                     │
│    ▼                                                                     │
│  ┌────────────────────────────────────────────────────┐                 │
│  │           ResultDisplay Component                  │                 │
│  │                                                     │                 │
│  │  • Display original image                          │                 │
│  │  • Display analyzed image                          │                 │
│  │  • Display statistics                              │                 │
│  │  • Display diagnosis                               │                 │
│  │  • Display recommendations                         │                 │
│  └────────────────────────────────────────────────────┘                 │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      USER SEES RESULTS                                   │
└─────────────────────────────────────────────────────────────────────────┘
```

## 📝 Chi tiết từng bước

### Bước 1-2: User Interaction
- Người dùng chọn file ảnh X-quang
- React lưu file vào state (`selectedFile`)
- Tạo preview cho ảnh gốc

### Bước 3: Frontend -> Backend
- Tạo FormData và append file
- Gọi `axios.post('http://localhost:5000/api/analyze', formData)`

### Bước 4: Backend Middleware
- CORS: Kiểm tra origin
- Multer: Parse file upload, lưu vào memory (Buffer)
- Router: Chuyển đến Controller

### Bước 5: Controller -> Service
- Controller validate file
- Gọi `pythonApiService.analyzeXrayImage(buffer, filename)`

### Bước 6: Backend -> Python AI
- Service tạo FormData mới
- POST đến `http://localhost:8000/predict`
- Gửi file buffer

### Bước 7: Python AI Processing
- Load AI model
- Phân tích ảnh
- Vẽ bounding boxes
- Trả về ảnh đã xử lý (binary)

### Bước 8: Python AI -> Backend
- Backend nhận Buffer của ảnh đã xử lý
- Convert sang Base64
- Tạo mock statistics
- Build response JSON

### Bước 9: Backend -> Frontend
- Gửi JSON chứa:
  - `analyzedImage`: base64 string
  - `statistics`: mock data
  - `metadata`: thông tin file

### Bước 10: Frontend Rendering
- React nhận response
- Update state
- ResultDisplay component render:
  - 2 ảnh (gốc vs analyzed)
  - Statistics cards
  - Diagnosis
  - Recommendations

## 🔄 State Management (React)

```javascript
// App.js states:
const [selectedFile, setSelectedFile] = useState(null);
const [originalImagePreview, setOriginalImagePreview] = useState(null);
const [analysisResult, setAnalysisResult] = useState(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);
```

## 🎯 Design Patterns

1. **BFF (Backend for Frontend)**: Express làm trung gian
2. **Adapter Pattern**: pythonApiService che giấu Python API
3. **Controller-Service**: Tách biệt HTTP logic và business logic
4. **Component-Based**: React components độc lập, tái sử dụng
