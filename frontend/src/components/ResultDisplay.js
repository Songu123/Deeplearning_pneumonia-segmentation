/**
 * ResultDisplay Component
 * Hiển thị kết quả phân tích: ảnh gốc, ảnh đã phân tích, và thống kê
 */

import React from 'react';
import './ResultDisplay.css';

const ResultDisplay = ({ originalImage, analysisResult }) => {
  if (!analysisResult) {
    return null;
  }

  const { analyzedImage, statistics, metadata } = analysisResult;

  // Xác định màu sắc dựa trên mức độ nghiêm trọng
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'HIGH':
        return '#d32f2f';
      case 'MEDIUM':
        return '#f57c00';
      case 'LOW':
        return '#388e3c';
      default:
        return '#666';
    }
  };

  const getSeverityText = (severity) => {
    switch (severity) {
      case 'HIGH':
        return 'Cao';
      case 'MEDIUM':
        return 'Trung bình';
      case 'LOW':
        return 'Thấp';
      default:
        return 'Không xác định';
    }
  };

  return (
    <div className="result-container">
      {/* Header */}
      <div className="result-header">
        <h2>📊 Kết quả Phân tích</h2>
        <div className="report-id">Mã báo cáo: {statistics.reportID}</div>
      </div>

      {/* Images Section */}
      <div className="images-section">
        {/* Ảnh gốc */}
        <div className="image-box">
          <h3>🖼️ Ảnh X-quang Gốc</h3>
          <div className="image-wrapper">
            <img src={originalImage} alt="Original X-ray" />
          </div>
          <p className="image-caption">Ảnh tải lên: {metadata.originalFileName}</p>
        </div>

        {/* Ảnh đã phân tích */}
        <div className="image-box">
          <h3>🔍 Ảnh Đã Phân tích</h3>
          <div className="image-wrapper">
            <img src={analyzedImage} alt="Analyzed X-ray" />
          </div>
          <p className="image-caption">Vùng bất thường đã được khoanh vùng</p>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="statistics-section">
        <h3>📈 Thống kê Chi tiết</h3>
        
        {/* Chỉ số chính */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <div className="stat-label">Độ tin cậy</div>
              <div className="stat-value">{statistics.confidenceScore}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📐</div>
            <div className="stat-content">
              <div className="stat-label">Diện tích ảnh hưởng</div>
              <div className="stat-value">{statistics.affectedAreaPercent}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <div className="stat-label">Mức độ nghiêm trọng</div>
              <div 
                className="stat-value severity"
                style={{ color: getSeverityColor(statistics.severity) }}
              >
                {getSeverityText(statistics.severity)}
              </div>
            </div>
          </div>
        </div>

        {/* Chẩn đoán */}
        <div className="diagnosis-box">
          <h4>💊 Chẩn đoán</h4>
          <p>{statistics.diagnosis}</p>
        </div>

        {/* Các bệnh phát hiện */}
        <div className="conditions-box">
          <h4>🔬 Các Tình trạng Phát hiện</h4>
          <div className="conditions-list">
            {statistics.detectedConditions.map((condition, index) => (
              <div key={index} className="condition-item">
                <span className="condition-name">{condition.name}</span>
                <div className="probability-bar">
                  <div 
                    className="probability-fill"
                    style={{ width: condition.probability }}
                  ></div>
                  <span className="probability-text">{condition.probability}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Khuyến nghị */}
        <div className="recommendations-box">
          <h4>💡 Khuyến nghị</h4>
          <ul>
            {statistics.recommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))}
          </ul>
        </div>

        {/* Metadata */}
        <div className="metadata-box">
          <h4>ℹ️ Thông tin Xử lý</h4>
          <div className="metadata-grid">
            <div className="metadata-item">
              <span className="metadata-label">Thời gian xử lý:</span>
              <span className="metadata-value">
                {new Date(metadata.processedAt).toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Kích thước file:</span>
              <span className="metadata-value">{metadata.fileSize}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        ⚕️ <strong>Lưu ý:</strong> Kết quả này chỉ mang tính chất tham khảo. 
        Vui lòng tham khảo ý kiến bác sĩ chuyên khoa để có chẩn đoán chính xác.
      </div>
    </div>
  );
};

export default ResultDisplay;
