import React, { useState } from 'react';
import './XrayUpload.css';

function XrayUpload({ onXrayPredict, loading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type - check both MIME type and extension
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/bmp'];
    const validExtensions = ['.png', '.jpg', '.jpeg', '.bmp'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
      setError('Invalid file type. Please select a PNG, JPG, JPEG, or BMP image.');
      setSuccess(false);
      return;
    }

    // Validate file size (16MB max)
    if (file.size > 16 * 1024 * 1024) {
      setError('File size too large. Maximum size is 16MB.');
      setSuccess(false);
      return;
    }

    setError(null);
    setSuccess(false);
    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.onerror = () => {
      setError('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setError(null);
    setSuccess(false);
    const formData = new FormData();
    formData.append('xray', selectedFile);

    try {
      await onXrayPredict(formData);
      setSuccess(true);
    } catch (err) {
      const errorMsg = err.message || 'Failed to analyze X-ray';
      setError(errorMsg);
      setSuccess(false);
      // Show error for a few seconds then clear if it's about model not being available
      if (errorMsg.includes('model not available') || errorMsg.includes('not loaded')) {
        setTimeout(() => {
          setError(null);
        }, 5000);
      }
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    setSuccess(false);
    // Reset file input
    const fileInput = document.getElementById('xray-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  return (
    <div className="xray-upload-container">
      <div className="xray-card">
        <h3>Chest X-Ray Analysis (Optional)</h3>
        <p className="xray-description">
          Upload a chest X-ray image (PNG, JPG, JPEG, BMP) to enhance pneumonia detection accuracy using advanced image analysis
        </p>

        {!preview ? (
          <div className="upload-area">
            <input
              type="file"
              id="xray-upload"
              accept="image/png,image/jpeg,image/jpg,image/bmp,.png,.jpg,.jpeg,.bmp"
              onChange={handleFileSelect}
              className="file-input"
            />
            <label htmlFor="xray-upload" className="upload-label">
              <div className="upload-icon"></div>
              <div className="upload-text">
                <strong>Click to select X-ray image</strong>
                <span>or drag and drop</span>
              </div>
              <div className="upload-hint">PNG, JPG, JPEG, or BMP (max 16MB)</div>
            </label>
          </div>
        ) : (
          <div className="preview-area">
            <div className="preview-image-container">
              <img src={preview} alt="X-ray preview" className="preview-image" />
              <button onClick={handleClear} className="clear-btn" title="Remove image">×</button>
            </div>
            <div className="preview-info">
              <p><strong>File:</strong> {selectedFile.name}</p>
              <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              <p><strong>Type:</strong> {selectedFile.type || 'Image'}</p>
            </div>
            <button
              onClick={handleUpload}
              disabled={loading}
              className="analyze-btn"
            >
              {loading ? (
                <>
                  <span className="spinner"></span> Analyzing X-Ray...
                </>
              ) : (
                'Analyze X-Ray'
              )}
            </button>
            {success && (
              <div className="success-message">
                Analysis complete! Check results below.
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="xray-error">
            <p>{error}</p>
            {error.includes('model not available') && (
              <div className="error-hint">
                <p><strong>To enable X-ray analysis:</strong></p>
                <ol>
                  <li>Open a terminal in the project root</li>
                  <li>Run: <code>python train_pneumonia_simple.py</code></li>
                  <li>Wait for training to complete (~20-40 minutes)</li>
                  <li>Restart the Flask backend: <code>cd backend && python app.py</code></li>
                </ol>
                <p className="note"><strong>Tip:</strong> The system works perfectly for symptom-based diagnosis without the X-ray model. You can use all other features right now!</p>
                <p className="note">Training is currently running in the background. Check the terminal for progress.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default XrayUpload;
