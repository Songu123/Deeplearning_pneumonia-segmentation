from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware # Thêm dòng này
from ultralytics import YOLO
import cv2
import numpy as np
import uvicorn
import os # Thêm dòng này

# Khởi tạo App FastAPI
app = FastAPI(title="Pneumonia Detection API")

# --- THÊM CÁI NÀY ĐỂ REACT CÓ THỂ GỌI API ---
# Cấu hình CORS
origins = [
    "http://localhost:3000",  # Đây là địa chỉ React app sẽ chạy
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Cho phép tất cả methods
    allow_headers=["*"], # Cho phép tất cả headers
)
# ----------------------------------------

# Tải model AI của bạn
# Đảm bảo bạn đặt file best.pt cùng thư mục với main.py
# HOẶC điền đúng đường dẫn tuyệt đối
model_path = os.path.join(os.path.dirname(__file__), "best2.pt")
model = YOLO(model_path) 

@app.get("/") # Tạo một endpoint gốc để kiểm tra
def read_root():
    return {"Hello": "Welcome to AI API"}

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Pneumonia Detection API",
        "model_loaded": model is not None,
        "version": "1.0.0"
    }

@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    """
    Endpoint nhận ảnh, phân tích và trả về ảnh đã vẽ kết quả.
    """
    # 1. Đọc file ảnh upload
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)  # Sử dụng frombuffer thay vì fromstring
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        return {"error": "Không thể đọc ảnh"}
    
    # 2. Chạy model YOLOv8 với confidence threshold
    results = model.predict(img, conf=0.25, iou=0.45, verbose=False)
    
    # 3. Vẽ kết quả lên ảnh với bounding boxes rõ ràng
    annotated_img = img.copy()
    
    # Lấy kết quả detection
    if len(results) > 0:
        boxes = results[0].boxes
        
        if boxes is not None and len(boxes) > 0:
            for box in boxes:
                # Lấy tọa độ bounding box
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                
                # Lấy confidence và class
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                class_name = model.names[cls] if cls < len(model.names) else f"Class {cls}"
                
                # Vẽ bounding box với màu đỏ nổi bật
                cv2.rectangle(annotated_img, (x1, y1), (x2, y2), (0, 0, 255), 3)
                
                # Vẽ label với background
                label = f"{class_name}: {conf:.2f}"
                font = cv2.FONT_HERSHEY_SIMPLEX
                font_scale = 0.8
                thickness = 2
                
                # Tính kích thước text
                (label_width, label_height), baseline = cv2.getTextSize(
                    label, font, font_scale, thickness
                )
                
                # Vẽ background cho label
                cv2.rectangle(
                    annotated_img,
                    (x1, y1 - label_height - 10),
                    (x1 + label_width + 10, y1),
                    (0, 0, 255),
                    -1
                )
                
                # Vẽ text
                cv2.putText(
                    annotated_img,
                    label,
                    (x1 + 5, y1 - 5),
                    font,
                    font_scale,
                    (255, 255, 255),
                    thickness
                )
                
                # Vẽ thêm dấu X tại tâm vùng bất thường
                center_x = (x1 + x2) // 2
                center_y = (y1 + y2) // 2
                marker_size = 10
                cv2.drawMarker(
                    annotated_img,
                    (center_x, center_y),
                    (0, 255, 255),
                    cv2.MARKER_CROSS,
                    marker_size * 2,
                    3
                )
            
            # Thêm text thông báo số vùng phát hiện
            detection_text = f"Phat hien {len(boxes)} vung bat thuong"
            cv2.putText(
                annotated_img,
                detection_text,
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (0, 255, 0),
                2
            )
        else:
            # Không phát hiện vùng bất thường
            cv2.putText(
                annotated_img,
                "Khong phat hien vung bat thuong",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (0, 255, 0),
                2
            )
    else:
        # Không có kết quả
        cv2.putText(
            annotated_img,
            "Khong co ket qua phan tich",
            (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.0,
            (0, 0, 255),
            2
        )
    
    # 4. Lưu ảnh kết quả (tạm thời) và trả về
    output_path = "temp_result.jpg"
    cv2.imwrite(output_path, annotated_img)
    
    # 5. Trả về file ảnh đã xử lý
    return FileResponse(output_path, media_type="image/jpeg")

# Chạy server
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)