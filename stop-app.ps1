# Script dừng tất cả services đang chạy
# Dùng khi muốn dừng toàn bộ ứng dụng

Write-Host "========================================" -ForegroundColor Red
Write-Host "🛑 DỪNG ỨNG DỤNG PHÂN TÍCH X-QUANG" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red
Write-Host ""

# Dừng Python (port 8000)
Write-Host "🐍 Đang dừng Python AI Service (port 8000)..." -ForegroundColor Yellow
$pythonProcess = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($pythonProcess) {
    Stop-Process -Id $pythonProcess -Force
    Write-Host "✅ Đã dừng Python AI Service" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Python AI Service không chạy" -ForegroundColor Gray
}

# Dừng Backend (port 5000)
Write-Host "⚡ Đang dừng Backend Express (port 5000)..." -ForegroundColor Yellow
$backendProcess = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($backendProcess) {
    Stop-Process -Id $backendProcess -Force
    Write-Host "✅ Đã dừng Backend Express" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Backend Express không chạy" -ForegroundColor Gray
}

# Dừng Frontend (port 3000)
Write-Host "⚛️  Đang dừng Frontend React (port 3000)..." -ForegroundColor Yellow
$frontendProcess = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($frontendProcess) {
    Stop-Process -Id $frontendProcess -Force
    Write-Host "✅ Đã dừng Frontend React" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Frontend React không chạy" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ ĐÃ DỪNG TẤT CẢ SERVICES" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
