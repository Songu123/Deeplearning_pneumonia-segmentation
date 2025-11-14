/**
 * FileUpload Component
 * Component cho phép người dùng chọn và upload file ảnh X-quang
 */

import React from 'react';
import './FileUpload.css';

const FileUpload = ({ onFileSelect, selectedFile, onAnalyze, isLoading }) => {
  // Xử lý khi người dùng chọn file
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Kiểm tra xem có phải file ảnh không
      if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file ảnh!');
        return;
      }
      
      // Kiểm tra kích thước file (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File quá lớn! Vui lòng chọn file nhỏ hơn 10MB.');
        return;
      }
      
      onFileSelect(file);
    }
  };

  // Xử lý khi người dùng kéo thả file
  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    } else {
      alert('Vui lòng chọn file ảnh!');
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  return (
    <div className="file-upload-container">
      <div 
        className="drop-zone" 
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="upload-icon">📤</div>
        <h3>Kéo thả file ảnh X-quang vào đây</h3>
        <p>hoặc</p>
        
        <label htmlFor="file-input" className="file-label">
          Chọn file từ máy tính
        </label>
        <input
          id="file-input"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        
        {selectedFile && (
          <div className="selected-file-info">
            <p>✓ Đã chọn: <strong>{selectedFile.name}</strong></p>
            <p>Kích thước: {(selectedFile.size / 1024).toFixed(2)} KB</p>
          </div>
        )}
      </div>

      <button
        className="analyze-button"
        onClick={onAnalyze}
        disabled={!selectedFile || isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Đang phân tích...
          </>
        ) : (
          <>
            🔬 Phân tích X-quang
          </>
        )}
      </button>
    </div>
  );
};

export default FileUpload;
