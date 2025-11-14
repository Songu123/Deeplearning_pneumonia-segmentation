/**
 * Main App Component
 * Quản lý state và điều phối data flow giữa các components
 */

import React, { useState } from 'react';
import axios from 'axios';
import FileUpload from './components/FileUpload';
import ResultDisplay from './components/ResultDisplay';
import './App.css';

// URL của Backend API
const API_URL = 'http://localhost:5000/api/analyze';

function App() {
  // State Management
  const [selectedFile, setSelectedFile] = useState(null);
  const [originalImagePreview, setOriginalImagePreview] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Handler khi người dùng chọn file
   */
  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setError(null);
    
    // Tạo preview cho ảnh gốc
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    
    // Reset kết quả cũ
    setAnalysisResult(null);
  };

  /**
   * Handler khi người dùng nhấn nút "Phân tích"
   * Data Flow: React -> Express -> Python -> Express -> React
   */
  const handleAnalyze = async () => {
    if (!selectedFile) {
      alert('Vui lòng chọn file ảnh trước!');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Bước 1: Tạo FormData để gửi file
      const formData = new FormData();
      formData.append('file', selectedFile);

      console.log('📤 Đang gửi ảnh đến Backend...');

      // Bước 2: Gọi API Express Backend
      const response = await axios.post(API_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // Timeout 60 giây
      });

      console.log('✅ Nhận kết quả từ Backend:', response.data);

      // Bước 3: Lưu kết quả vào state
      if (response.data.success) {
        setAnalysisResult(response.data.data);
      } else {
        throw new Error(response.data.message || 'Phân tích thất bại');
      }

    } catch (err) {
      console.error('❌ Lỗi khi phân tích:', err);
      
      let errorMessage = 'Đã xảy ra lỗi khi phân tích ảnh. ';
      
      if (err.code === 'ECONNABORTED') {
        errorMessage += 'Quá trình xử lý quá lâu. Vui lòng thử lại.';
      } else if (err.response) {
        errorMessage += err.response.data?.message || err.message;
      } else if (err.request) {
        errorMessage += 'Không thể kết nối đến server. Vui lòng kiểm tra xem Backend có đang chạy không.';
      } else {
        errorMessage += err.message;
      }
      
      setError(errorMessage);
      alert(errorMessage);
      
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Reset toàn bộ state để phân tích ảnh mới
   */
  const handleReset = () => {
    setSelectedFile(null);
    setOriginalImagePreview(null);
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="App">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>🏥 Hệ thống Phân tích X-quang Phổi</h1>
          <p>Sử dụng AI để phát hiện các bất thường trên ảnh X-quang phổi</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        <div className="container">
          {/* File Upload Section */}
          <FileUpload
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />

          {/* Error Display */}
          {error && (
            <div className="error-box">
              <strong>⚠️ Lỗi:</strong> {error}
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="loading-overlay">
              <div className="loading-spinner"></div>
              <p>Đang xử lý ảnh X-quang...</p>
              <p className="loading-subtext">Vui lòng đợi trong giây lát</p>
            </div>
          )}

          {/* Result Display Section */}
          {analysisResult && (
            <>
              <ResultDisplay
                originalImage={originalImagePreview}
                analysisResult={analysisResult}
              />
              
              {/* Reset Button */}
              <div className="action-buttons">
                <button className="reset-button" onClick={handleReset}>
                  🔄 Phân tích ảnh mới
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2025 AI Medical Imaging System | Chỉ sử dụng cho mục đích tham khảo y khoa</p>
      </footer>
    </div>
  );
}

export default App;
