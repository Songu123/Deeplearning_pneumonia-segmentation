/**
 * Python API Service - Adapter Pattern
 * Đây là lớp Service giúp "che giấu" sự phức tạp của việc gọi API Python
 * và xử lý dữ liệu trả về.
 */

const axios = require('axios');
const FormData = require('form-data');

// URL của Python AI Service
// const PYTHON_API_URL = 'http://192.168.220.133:8000/predict';
const PYTHON_API_URL = 'http://localhost:8000/predict';

class PythonApiService {
  /**
   * Gọi API Python để phân tích ảnh X-quang
   * @param {Buffer} fileBuffer - Buffer của file ảnh
   * @param {String} originalName - Tên file gốc
   * @returns {Promise<Buffer>} - Ảnh đã được phân tích dưới dạng Buffer
   */
  async analyzeXrayImage(fileBuffer, originalName) {
    try {
      // Tạo FormData để gửi file đến Python API
      const formData = new FormData();
      formData.append('file', fileBuffer, {
        filename: originalName,
        contentType: 'image/jpeg' // hoặc image/png tùy file
      });

      // Gọi API Python
      console.log('🔄 Đang gửi ảnh đến Python AI Service...');
      const response = await axios.post(PYTHON_API_URL, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        responseType: 'arraybuffer', // Nhận về dưới dạng binary (ảnh)
        timeout: 30000 // Timeout 30 giây
      });

      console.log('✅ Nhận kết quả từ Python AI Service thành công!');
      
      // Trả về Buffer của ảnh đã xử lý
      return Buffer.from(response.data);

    } catch (error) {
      console.error('❌ Lỗi khi gọi Python API:', error.message);
      
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Không thể kết nối đến Python AI Service. Vui lòng kiểm tra xem service có đang chạy tại http://localhost:8000 không.');
      }
      
      if (error.response) {
        throw new Error(`Python API trả về lỗi: ${error.response.status} - ${error.response.statusText}`);
      }
      
      throw new Error('Lỗi không xác định khi gọi Python API: ' + error.message);
    }
  }

  /**
   * Kiểm tra xem Python API có đang hoạt động không
   * @returns {Promise<Boolean>}
   */
  async checkHealth() {
    try {
      await axios.get('http://localhost:8000/health', { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
module.exports = new PythonApiService();
