from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import cv2
import numpy as np
import uvicorn
import os
import shutil # Import shutil de dam bao file temp duoc xoa

# --- SETUP CAC BIEN VA PATH ---
# Khai bao duong dan file model (best2.pt)
MODEL_FILENAME = "best2.pt"
MODEL_PATH = os.path.join(os.path.dirname(__file__), MODEL_FILENAME)
TEMP_OUTPUT_PATH = "temp_result.jpg"

# Kh?i t?o App FastAPI
app = FastAPI(title="Pneumonia Detection API")

# --- CAU HINH CORS (De React co the goi API) ---
origins = [
    "http://localhost:3000",  # Dia chi React app
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Cho phep tat ca methods
    allow_headers=["*"], # Cho phep tat ca headers
)
# ----------------------------------------

# T?i model AI cua ban
try:
    model = YOLO(MODEL_PATH)
except Exception as e:
    print(f"ERROR: Khong the tai model tu {MODEL_PATH}. Loi: {e}")
    model = None


@app.get("/")
def read_root():
    """Endpoint goc de kiem tra"""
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
    Endpoint nhan anh, phan tich va tra ve anh da ve ket qua.
    """
    if model is None:
        return {"error": "Model chua duoc tai. Vui long kiem tra file best2.pt"}

    try:
        # 1. Doc file anh upload
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return {"error": "Khong the doc anh. Dinh dang file khong hop le."}

        # 2. Chay model YOLOv8 voi confidence threshold
        results = model.predict(img, conf=0.25, iou=0.45, verbose=False)

        # 3. Ve ket qua len anh voi bounding boxes ro rang
        annotated_img = img.copy()

        # L?y k?t qu? detection
        num_detections = 0
        boxes = results[0].boxes if len(results) > 0 else None

        if boxes is not None and len(boxes) > 0:
            num_detections = len(boxes)
            
            for box in boxes:
                # L?y toa do bounding box
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                
                # L?y confidence va class
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                class_name = model.names.get(cls, f"Class {cls}")
                
                # Ve bounding box voi mau do noi bat
                cv2.rectangle(annotated_img, (x1, y1), (x2, y2), (0, 0, 255), 3) # RED

                # Ve label voi background
                label = f"{class_name}: {conf:.2f}"
                font = cv2.FONT_HERSHEY_SIMPLEX
                font_scale = 0.8
                thickness = 2
                
                # Tinh kich thuoc text
                (label_width, label_height), baseline = cv2.getTextSize(
                    label, font, font_scale, thickness
                )
                
                # Ve background cho label
                cv2.rectangle(
                    annotated_img,
                    (x1, y1 - label_height - 10),
                    (x1 + label_width + 10, y1),
                    (0, 0, 255), # RED background
                    -1
                )
                
                # Ve text
                cv2.putText(
                    annotated_img,
                    label,
                    (x1 + 5, y1 - 5),
                    font,
                    font_scale,
                    (255, 255, 255), # White text
                    thickness
                )
                
                # Ve them dau X tai tam vung bat thuong
                center_x = (x1 + x2) // 2
                center_y = (y1 + y2) // 2
                marker_size = 10
                cv2.drawMarker(
                    annotated_img,
                    (center_x, center_y),
                    (0, 255, 255), # Yellow marker
                    cv2.MARKER_CROSS,
                    marker_size * 2,
                    3
                )
            
            # Them text thong bao so vung phat hien
            detection_text = f"Phat hien {num_detections} vung bat thuong"
            text_color = (0, 255, 0) # Green
            
        else:
            # Khong phat hien hoac khong co ket qua
            detection_text = "Khong phat hien vung bat thuong"
            text_color = (0, 255, 0) # Green

        # Ve thong bao len goc anh
        cv2.putText(
            annotated_img,
            detection_text,
            (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.0,
            text_color,
            2
        )

        

        # 4. Luu anh ket qua (tam thoi) va tra ve
        # Dam bao file temp_result.jpg duoc luu dung cach
        cv2.imwrite(TEMP_OUTPUT_PATH, annotated_img, [cv2.IMWRITE_JPEG_QUALITY, 95])
        
        # 5. Tra ve file anh da xu ly
        return FileResponse(TEMP_OUTPUT_PATH, media_type="image/jpeg")

    except Exception as e:
        return {"error": f"Loi trong qua trinh xu ly: {e}"}

# Chay server
if __name__ == "__main__":
    # Su dung host="0.0.0.0" de server co the truy cap duoc tu ben ngoai (may thuc)
    uvicorn.run(app, host="0.0.0.0", port=8000)