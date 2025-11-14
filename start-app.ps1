# Script khởi động tự động cho ứng dụng X-quang Phổi
# Chạy file này để khởi động tất cả 3 services cùng lúc

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🏥 KHỞI ĐỘNG ỨNG DỤNG PHÂN TÍCH X-QUANG" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra xem có đang ở đúng thư mục không
if (-Not (Test-Path "main.py")) {
    Write-Host "❌ Lỗi: Vui lòng chạy script này từ thư mục d:\hocmay_utphoi" -ForegroundColor Red
    exit 1
}

# Kiểm tra Node.js
Write-Host "🔍 Kiểm tra Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Không tìm thấy Node.js. Vui lòng cài đặt Node.js trước." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green

# Kiểm tra Python
Write-Host "🔍 Kiểm tra Python..." -ForegroundColor Yellow
$pythonVersion = python --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Không tìm thấy Python. Vui lòng cài đặt Python trước." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Python: $pythonVersion" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📦 CÀI ĐẶT DEPENDENCIES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Cài đặt Backend dependencies
Write-Host ""
Write-Host "📥 Cài đặt Backend dependencies..." -ForegroundColor Yellow
if (Test-Path "backend/node_modules") {
    Write-Host "✅ Backend dependencies đã được cài đặt" -ForegroundColor Green
} else {
    Set-Location backend
    npm install
    Set-Location ..
    Write-Host "✅ Đã cài đặt Backend dependencies" -ForegroundColor Green
}

# Cài đặt Frontend dependencies
Write-Host ""
Write-Host "📥 Cài đặt Frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "frontend/node_modules") {
    Write-Host "✅ Frontend dependencies đã được cài đặt" -ForegroundColor Green
} else {
    Set-Location frontend
    npm install
    Set-Location ..
    Write-Host "✅ Đã cài đặt Frontend dependencies" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🚀 KHỞI ĐỘNG SERVICES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Đang khởi động 3 services..." -ForegroundColor Yellow
Write-Host ""
Write-Host "1️⃣  Python AI Service   -> http://localhost:8000" -ForegroundColor Magenta
Write-Host "2️⃣  Backend Express     -> http://localhost:5000" -ForegroundColor Blue
Write-Host "3️⃣  Frontend React      -> http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  Lưu ý: Cửa sổ PowerShell sẽ mở 3 terminal mới." -ForegroundColor Yellow
Write-Host "⚠️  Để dừng ứng dụng, nhấn Ctrl+C trong mỗi terminal." -ForegroundColor Yellow
Write-Host ""

# Khởi động Python AI Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '🐍 PYTHON AI SERVICE' -ForegroundColor Magenta; Write-Host 'Port: 8000' -ForegroundColor Cyan; Write-Host ''; python main.py"

Start-Sleep -Seconds 2

# Khởi động Backend Express
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; Write-Host '⚡ BACKEND EXPRESS' -ForegroundColor Blue; Write-Host 'Port: 5000' -ForegroundColor Cyan; Write-Host ''; npm start"

Start-Sleep -Seconds 3

# Khởi động Frontend React
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; Write-Host '⚛️  FRONTEND REACT' -ForegroundColor Green; Write-Host 'Port: 3000' -ForegroundColor Cyan; Write-Host ''; npm start"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ HOÀN TẤT!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Trình duyệt sẽ tự động mở sau vài giây..." -ForegroundColor Yellow
Write-Host "🌐 Hoặc truy cập thủ công: http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
Write-Host "📚 Xem hướng dẫn chi tiết trong README.md" -ForegroundColor Cyan
Write-Host ""
