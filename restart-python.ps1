# Script restart Python AI Service
# Su dung khi da cap nhat code trong main.py

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RESTART PYTHON AI SERVICE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Tìm và dừng process Python trên port 8000
Write-Host "Dang tim Python service tren port 8000..." -ForegroundColor Yellow

$pythonProcess = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess

if ($pythonProcess) {
    Write-Host "Dang dung Python service (PID: $pythonProcess)..." -ForegroundColor Yellow
    Stop-Process -Id $pythonProcess -Force
    Start-Sleep -Seconds 2
    Write-Host "Da dung Python service" -ForegroundColor Green
} else {
    Write-Host "Python service khong chay tren port 8000" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Dang khoi dong Python service voi code moi..." -ForegroundColor Yellow
Write-Host ""

# Kiểm tra file main.py tồn tại
if (-Not (Test-Path "main.py")) {
    Write-Host "Khong tim thay file main.py" -ForegroundColor Red
    Write-Host "Vui long chay script nay tu thu muc d:\hocmay_utphoi" -ForegroundColor Red
    exit 1
}

# Khởi động Python service trong terminal mới
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
cd '$PWD'
Write-Host '========================================' -ForegroundColor Magenta
Write-Host 'PYTHON AI SERVICE - UPDATED VERSION' -ForegroundColor Magenta
Write-Host '========================================' -ForegroundColor Magenta
Write-Host ''
Write-Host 'Cap nhat moi:' -ForegroundColor Cyan
Write-Host '  - Ve bounding boxes mau do ro rang' -ForegroundColor Green
Write-Host '  - Hien thi label voi confidence' -ForegroundColor Green
Write-Host '  - Dau X tai tam vung bat thuong' -ForegroundColor Green
Write-Host '  - Confidence threshold: 0.25' -ForegroundColor Green
Write-Host ''
Write-Host 'Port: 8000' -ForegroundColor Cyan
Write-Host 'Endpoint: http://localhost:8000/predict' -ForegroundColor Cyan
Write-Host ''
Write-Host '----------------------------------------' -ForegroundColor Gray
Write-Host ''
python main.py
"@

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "PYTHON SERVICE DA DUOC KHOI DONG LAI" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Luu y:" -ForegroundColor Yellow
Write-Host "  - Mot terminal moi da duoc mo" -ForegroundColor Gray
Write-Host "  - Doi 3-5 giay de service khoi dong hoan toan" -ForegroundColor Gray
Write-Host "  - Sau do test lai o Frontend (http://localhost:3000)" -ForegroundColor Gray
Write-Host ""
Write-Host "Hoac test bang script:" -ForegroundColor Cyan
Write-Host "   python test_api.py" -ForegroundColor White
Write-Host ""
