/**
 * Backend Server - BFF (Backend-for-Frontend)
 * Express.js server cho ứng dụng phân tích X-quang phổi
 * Chạy trên port 5000
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const analysisController = require('./controllers/analysisController');

// Khởi tạo Express app
const app = express();
const PORT = process.env.PORT || 5000;

// ========================
// MIDDLEWARE CONFIGURATION
// ========================

// 1. CORS - Cho phép React (localhost:3000) gọi API
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. Body Parser - Xử lý JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Multer - Xử lý file upload
// Sử dụng memoryStorage để lưu file vào RAM (Buffer)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // Giới hạn 10MB
  },
  fileFilter: (req, file, cb) => {
    // Chỉ chấp nhận file ảnh
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh!'), false);
    }
  }
});

// ========================
// LOGGING MIDDLEWARE
// ========================
app.use((req, res, next) => {
  console.log(`\n📨 [${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ========================
// API ROUTES
// ========================

/**
 * POST /api/analyze
 * Endpoint chính để phân tích ảnh X-quang
 */
app.post('/api/analyze', 
  upload.single('file'), // Middleware multer xử lý file upload với field name là 'file'
  (req, res) => analysisController.analyzeXray(req, res)
);

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => analysisController.healthCheck(req, res));

/**
 * GET /
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'XRay Analysis Backend API',
    version: '1.0.0',
    endpoints: {
      analyze: 'POST /api/analyze',
      health: 'GET /api/health'
    }
  });
});

// ========================
// ERROR HANDLING MIDDLEWARE
// ========================

// Xử lý lỗi Multer (file upload)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File quá lớn! Vui lòng chọn file nhỏ hơn 10MB.'
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Lỗi upload file: ' + err.message
    });
  }
  
  if (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Đã xảy ra lỗi không xác định'
    });
  }
  
  next();
});

// Xử lý 404 - Route không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint không tồn tại'
  });
});

// ========================
// START SERVER
// ========================
app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║   🏥 XRAY ANALYSIS BACKEND SERVER        ║');
  console.log('╚════════════════════════════════════════════╝');
  console.log(`\n🚀 Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`📡 API Endpoint: http://localhost:${PORT}/api/analyze`);
  console.log(`💚 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`\n⚠️  Lưu ý: Đảm bảo Python AI Service đang chạy tại http://localhost:8000\n`);
});

// Xử lý graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Đang tắt server...');
  process.exit(0);
});

module.exports = app;
