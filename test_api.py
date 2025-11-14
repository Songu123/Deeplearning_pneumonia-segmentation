"""
Script test Python API
Kiểm tra xem Python AI Service có hoạt động và vẽ bounding boxes đúng không
"""

import requests
import cv2
import numpy as np
from PIL import Image
import io

# URL của Python API
API_URL = "http://localhost:8000/predict"

def test_api_with_image(image_path):
    """
    Test API với một ảnh X-quang
    """
    print(f"\n{'='*50}")
    print(f"🧪 Testing API với ảnh: {image_path}")
    print(f"{'='*50}\n")
    
    try:
        # Kiểm tra file tồn tại
        with open(image_path, 'rb') as f:
            files = {'file': f}
            
            print("📤 Đang gửi ảnh đến API...")
            response = requests.post(API_URL, files=files, timeout=30)
            
            if response.status_code == 200:
                print("✅ API trả về thành công!")
                
                # Lưu ảnh kết quả
                output_path = "test_result.jpg"
                with open(output_path, 'wb') as out_file:
                    out_file.write(response.content)
                
                print(f"💾 Đã lưu ảnh kết quả: {output_path}")
                
                # Hiển thị thông tin
                img = cv2.imread(output_path)
                if img is not None:
                    height, width = img.shape[:2]
                    print(f"📐 Kích thước ảnh kết quả: {width}x{height}")
                    print(f"\n✅ Kiểm tra file '{output_path}' để xem vùng khoanh vùng!")
                else:
                    print("⚠️ Không thể đọc ảnh kết quả")
                    
            else:
                print(f"❌ API trả về lỗi: {response.status_code}")
                print(f"   Chi tiết: {response.text}")
                
    except FileNotFoundError:
        print(f"❌ Không tìm thấy file: {image_path}")
    except requests.exceptions.ConnectionError:
        print("❌ Không thể kết nối đến API. Đảm bảo Python service đang chạy tại http://localhost:8000")
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")

def check_api_health():
    """
    Kiểm tra health của API
    """
    print("\n🏥 Kiểm tra trạng thái API...")
    try:
        response = requests.get("http://localhost:8000/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print("✅ API đang hoạt động")
            print(f"   Service: {data.get('service')}")
            print(f"   Model loaded: {data.get('model_loaded')}")
            print(f"   Version: {data.get('version')}")
            return True
        else:
            print("⚠️ API trả về status code:", response.status_code)
            return False
    except:
        print("❌ Không thể kết nối đến API")
        return False

if __name__ == "__main__":
    print("\n" + "="*60)
    print("🧪 TEST PYTHON AI SERVICE")
    print("="*60)
    
    # Kiểm tra health
    if not check_api_health():
        print("\n⚠️ Vui lòng khởi động Python service trước:")
        print("   python main.py")
        exit(1)
    
    # Test với ảnh
    print("\n" + "="*60)
    print("📝 HƯỚNG DẪN:")
    print("="*60)
    print("1. Đặt file ảnh X-quang vào thư mục hiện tại")
    print("2. Nhập tên file ảnh (ví dụ: xray.jpg)")
    print("3. Script sẽ gửi ảnh đến API và lưu kết quả")
    print("="*60)
    
    # Nhập tên file
    image_path = input("\n📁 Nhập tên file ảnh (hoặc Enter để skip): ").strip()
    
    if image_path:
        test_api_with_image(image_path)
    else:
        print("\n✅ Test hoàn tất. API đang hoạt động bình thường.")
    
    print("\n" + "="*60)
    print("✅ HOÀN TẤT!")
    print("="*60 + "\n")
