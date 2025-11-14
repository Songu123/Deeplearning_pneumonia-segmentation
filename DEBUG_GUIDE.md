# 🐛 Hướng dẫn Debug - Vấn đề Không Thấy Vùng Khoanh Vùng

## 🔍 Nguyên nhân có thể

1. **Model không phát hiện được vùng bất thường** trên ảnh X-quang cụ thể
2. **Confidence threshold quá cao** - Model phát hiện nhưng độ tin cậy thấp
3. **Model chưa được train tốt** với loại ảnh X-quang đang test
4. **Code Python vẽ bounding box chưa đúng**

## ✅ Giải pháp đã áp dụng

### 1. Cập nhật `main.py` với vẽ bounding box rõ ràng

Đã thay đổi từ:
```python
annotated_img = results[0].plot()  # Cách cũ - không rõ ràng
```

Sang:
```python
# Vẽ từng bounding box với màu đỏ nổi bật
cv2.rectangle(annotated_img, (x1, y1), (x2, y2), (0, 0, 255), 3)
cv2.putText(...)  # Thêm label
cv2.drawMarker(...)  # Thêm dấu X tại tâm
```

### 2. Giảm confidence threshold

```python
results = model.predict(img, conf=0.25, iou=0.45, verbose=False)
```

- `conf=0.25`: Chấp nhận phát hiện có confidence ≥ 25%
- `iou=0.45`: IoU threshold cho NMS

## 🧪 Cách kiểm tra

### Bước 1: Khởi động lại Python API

```powershell
# Dừng Python service hiện tại (Ctrl+C)
# Sau đó chạy lại:
python main.py
```

### Bước 2: Test với script kiểm tra

```powershell
# Chạy script test
python test_api.py
```

Script sẽ:
- Kiểm tra API có hoạt động không
- Gửi ảnh test đến API
- Lưu kết quả về `test_result.jpg`

### Bước 3: Test qua Web App

1. Khởi động đầy đủ 3 services
2. Upload ảnh X-quang
3. Kiểm tra ảnh kết quả

## 📊 Kiểm tra Model có phát hiện không

### Option 1: Xem log Python terminal

Khi upload ảnh, xem terminal Python có in ra:
- "Phát hiện X vùng bất thường" ✅
- "Không phát hiện vùng bất thường" ⚠️

### Option 2: Test trực tiếp với Python

```python
from ultralytics import YOLO
import cv2

# Load model
model = YOLO("best.pt")

# Load ảnh test
img = cv2.imread("path/to/xray.jpg")

# Predict với confidence thấp
results = model.predict(img, conf=0.1, verbose=True)

# In kết quả
for r in results:
    print(f"Số bounding boxes: {len(r.boxes)}")
    for box in r.boxes:
        print(f"  - Class: {box.cls}, Conf: {box.conf:.3f}")
```

## 🔧 Điều chỉnh nếu vẫn không thấy

### 1. Giảm confidence threshold hơn nữa

Trong `main.py`, dòng:
```python
results = model.predict(img, conf=0.25, iou=0.45, verbose=False)
```

Thay đổi thành:
```python
results = model.predict(img, conf=0.1, iou=0.45, verbose=True)
```

### 2. Kiểm tra model có load đúng không

Thêm vào sau dòng load model:
```python
model = YOLO(model_path)
print(f"✅ Model loaded: {model_path}")
print(f"📋 Classes: {model.names}")
```

### 3. Vẽ tất cả prediction (kể cả low confidence)

Thay đổi trong `main.py`:
```python
# Predict với conf rất thấp để xem tất cả
results = model.predict(img, conf=0.05, verbose=True)
```

### 4. Test với ảnh mẫu khác

- Thử với nhiều ảnh X-quang khác nhau
- Một số ảnh có thể không có vùng bất thường thật sự
- Model chỉ phát hiện nếu có pattern nó được train

## 📝 Checklist Debug

- [ ] Python service đang chạy (port 8000)
- [ ] File `best.pt` tồn tại và đúng đường dẫn
- [ ] Ảnh X-quang có định dạng hợp lệ (jpg, png)
- [ ] Backend service đang chạy (port 5000)
- [ ] Frontend service đang chạy (port 3000)
- [ ] Kiểm tra console log ở Browser (F12)
- [ ] Kiểm tra terminal Python có lỗi không
- [ ] Test với script `test_api.py`

## 🎯 Kết quả mong đợi

Khi model phát hiện thành công, bạn sẽ thấy:

1. **Trên ảnh kết quả**:
   - ✅ Khung màu đỏ bao quanh vùng bất thường
   - ✅ Label hiển thị class name và confidence
   - ✅ Dấu X màu vàng ở tâm vùng
   - ✅ Text "Phát hiện X vùng bất thường"

2. **Trong terminal Python**:
   ```
   INFO:     127.0.0.1:XXXX - "POST /predict HTTP/1.1" 200 OK
   ```

3. **Trong Frontend**:
   - Ảnh gốc bên trái
   - Ảnh có khoanh vùng bên phải
   - Thống kê chi tiết

## 🆘 Vẫn không hoạt động?

### Trường hợp 1: Model không phát hiện gì
➡️ **Nguyên nhân**: Ảnh test không có pattern model đã học
➡️ **Giải pháp**: 
- Thử ảnh X-quang khác
- Retrain model với data phù hợp hơn
- Giảm confidence threshold xuống 0.05

### Trường hợp 2: API trả về ảnh trắng/đen
➡️ **Nguyên nhân**: Lỗi khi decode/encode ảnh
➡️ **Giải pháp**:
- Kiểm tra log Python
- Thử format ảnh khác (JPG vs PNG)

### Trường hợp 3: Bounding box quá nhỏ không thấy
➡️ **Nguyên nhân**: Vùng phát hiện quá nhỏ
➡️ **Giải pháp**: Tăng độ dày line trong code:
```python
cv2.rectangle(annotated_img, (x1, y1), (x2, y2), (0, 0, 255), 5)  # Tăng từ 3 lên 5
```

## 📞 Support

Nếu vẫn gặp vấn đề, kiểm tra:
1. File `main.py` đã được cập nhật chưa
2. Đã restart Python service chưa
3. Log trong terminal Python có lỗi gì không
4. Thử với script `test_api.py` trước

---

**💡 Tip**: Model AI chỉ phát hiện những gì nó được train. Nếu ảnh test khác xa với training data, model có thể không phát hiện được.
