/**
 * Analysis Controller
 * Xử lý logic nghiệp vụ cho endpoint phân tích X-quang
 */

const pythonApiService = require('../services/pythonApiService');

class AnalysisController {
  /**
   * Xử lý request phân tích ảnh X-quang
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async analyzeXray(req, res) {
    try {
      // 1. Kiểm tra xem có file upload không
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng upload một file ảnh X-quang'
        });
      }

      const { buffer, originalname, mimetype } = req.file;

      // 2. Validate file type
      if (!mimetype.startsWith('image/')) {
        return res.status(400).json({
          success: false,
          message: 'File upload phải là ảnh (jpg, png, ...)'
        });
      }

      console.log(`📤 Nhận file upload: ${originalname} (${(buffer.length / 1024).toFixed(2)} KB)`);

      // 3. Gọi Service để xử lý với Python API
      const resultImageBuffer = await pythonApiService.analyzeXrayImage(
        buffer,
        originalname
      );

      // 4. Tạo Mock Statistics (Dữ liệu giả lập)
      const mockStats = this.generateMockStatistics();

      // 5. Chuyển ảnh kết quả sang Base64 để gửi về client
      const resultImageBase64 = resultImageBuffer.toString('base64');
      const resultImageDataUrl = `data:image/png;base64,${resultImageBase64}`;

      // 6. Trả về kết quả cho Frontend
      return res.status(200).json({
        success: true,
        data: {
          // Ảnh kết quả (đã được Python API xử lý)
          analyzedImage: resultImageDataUrl,
          
          // Thống kê phân tích
          statistics: mockStats,
          
          // Metadata
          metadata: {
            originalFileName: originalname,
            processedAt: new Date().toISOString(),
            fileSize: `${(buffer.length / 1024).toFixed(2)} KB`
          }
        }
      });

    } catch (error) {
      console.error('❌ Lỗi trong quá trình phân tích:', error);
      
      return res.status(500).json({
        success: false,
        message: error.message || 'Đã xảy ra lỗi khi phân tích ảnh X-quang',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  /**
   * Tạo dữ liệu thống kê giả lập
   * @returns {Object} Mock statistics
   */
  generateMockStatistics() {
    // Tạo điểm tin cậy ngẫu nhiên từ 55% - 95%
    const confidenceScore = (Math.random() * 0.4 + 0.55);
    
    // Tạo tỷ lệ diện tích bị ảnh hưởng từ 5% - 25%
    const affectedAreaPercent = Math.floor(Math.random() * 20 + 5);
    
    // Tạo ID báo cáo duy nhất
    const reportID = `RPT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Chẩn đoán dựa trên confidence và affected area
    let diagnosis = '';
    let severity = '';
    
    if (confidenceScore > 0.85 && affectedAreaPercent > 15) {
      diagnosis = 'Phát hiện vùng mờ bất thường nghiêm trọng. Khuyến nghị tái khám ngay lập tức và làm thêm xét nghiệm CT scan.';
      severity = 'HIGH';
    } else if (confidenceScore > 0.70 && affectedAreaPercent > 10) {
      diagnosis = 'Phát hiện vùng mờ bất thường. Khuyến nghị xem xét kỹ lưỡng và theo dõi sát trong 1-2 tuần.';
      severity = 'MEDIUM';
    } else {
      diagnosis = 'Phát hiện một số dấu hiệu bất thường nhẹ. Nên theo dõi định kỳ.';
      severity = 'LOW';
    }

    return {
      reportID,
      confidenceScore: (confidenceScore * 100).toFixed(2) + '%',
      confidenceScoreRaw: confidenceScore,
      affectedAreaPercent: affectedAreaPercent + '%',
      affectedAreaPercentRaw: affectedAreaPercent,
      diagnosis,
      severity,
      detectedConditions: [
        { name: 'Opacity (Vùng mờ)', probability: (Math.random() * 30 + 60).toFixed(1) + '%' },
        { name: 'Infiltration (Thâm nhiễm)', probability: (Math.random() * 40 + 30).toFixed(1) + '%' },
        { name: 'Pneumonia Risk', probability: (Math.random() * 25 + 15).toFixed(1) + '%' }
      ],
      recommendations: [
        'Tư vấn với bác sĩ chuyên khoa phổi',
        'Làm thêm xét nghiệm máu',
        'Chụp lại X-quang sau 2 tuần nếu có triệu chứng'
      ]
    };
  }

  /**
   * Health check endpoint
   */
  async healthCheck(req, res) {
    const pythonApiHealthy = await pythonApiService.checkHealth();
    
    return res.status(200).json({
      success: true,
      service: 'XRay Analysis Backend',
      status: 'running',
      pythonApiStatus: pythonApiHealthy ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
}

// Export singleton instance
module.exports = new AnalysisController();
