import React, { useState, useRef } from 'react';

const FileUploader = ({ onUploadSuccess }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const processFile = (file) => {
    // Validate file type
    const fileType = file.name.split('.').pop().toLowerCase();
    if (!['csv', 'xlsx', 'xls', 'json'].includes(fileType)) {
      setError('Unsupported file type. Please upload CSV, JSON, or Excel.');
      return;
    }

    setError('');
    setFileName(file.name);
    setUploading(true);
    setProgress(0);

    // Simulate progressive upload & extraction
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploading(false);
            if (onUploadSuccess) {
              onUploadSuccess(file.name);
            }
          }, 600);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  return (
    <div className={`uploader-container ${isDragActive ? 'drag-active' : ''} ${uploading ? 'uploading' : ''}`}>
      <input
        ref={fileInputRef}
        type="file"
        className="file-input-hidden"
        onChange={handleChange}
        accept=".csv, .xlsx, .xls, .json"
      />

      {!uploading && !fileName && (
        <div className="upload-prompt" onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}>
          <div className="upload-icon-circle">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <h3>Drag and drop your ESG data sheet here</h3>
          <p className="file-formats">Supports CSV, JSON, or Excel sheets (.xlsx)</p>
          <div className="divider"><span>OR</span></div>
          <button type="button" className="btn btn-primary" onClick={onButtonClick}>
            Browse System Files
          </button>
        </div>
      )}

      {uploading && (
        <div className="upload-progress-wrapper">
          <div className="upload-spinner"></div>
          <h4>Ingesting and verifying document...</h4>
          <p className="file-name">{fileName}</p>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="progress-percentage">{progress}% completed</span>
        </div>
      )}

      {!uploading && fileName && (
        <div className="upload-success-wrapper">
          <div className="success-icon-circle">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3>Ingestion complete!</h3>
          <p className="success-message">Successfully parsed activity entries & mapped carbon factors.</p>
          <div className="parsed-file-pill">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            {fileName}
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => { setFileName(''); setProgress(0); }}>
            Upload Another File
          </button>
        </div>
      )}

      {error && <div className="alert alert-error upload-error">{error}</div>}

      <style>{`
        .uploader-container {
          background: #FFFFFF;
          border: 2px dashed rgba(0, 0, 0, 0.15);
          border-radius: var(--border-radius-lg);
          padding: 48px 32px;
          text-align: center;
          transition: var(--transition-smooth);
          position: relative;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .uploader-container.drag-active {
          border-color: #000000;
          background: rgba(0, 0, 0, 0.04);
          box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05);
        }

        .file-input-hidden {
          display: none;
        }

        .upload-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .upload-icon-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.04);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
          border: 1px solid rgba(0, 0, 0, 0.08);
        }

        .uploader-container.drag-active .upload-icon-circle {
          animation: bounce 0.8s infinite alternate;
        }

        @keyframes bounce {
          0% { transform: translateY(0); }
          100% { transform: translateY(-6px); }
        }

        .file-formats {
          color: var(--text-muted);
          font-size: 0.88rem;
        }

        .divider {
          display: flex;
          align-items: center;
          width: 200px;
          color: var(--text-muted);
          font-size: 0.75rem;
          font-weight: 600;
          margin: 8px 0;
        }

        .divider::before, .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(0, 0, 0, 0.08);
        }

        .divider span {
          padding: 0 10px;
        }

        /* Progress state styling */
        .upload-progress-wrapper, .upload-success-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .upload-spinner {
          width: 36px;
          height: 36px;
          border: 3px solid rgba(0, 0, 0, 0.08);
          border-top-color: #000000;
          border-radius: 50%;
          animation: spin 1s infinite linear;
        }

        .file-name {
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
          background: rgba(0, 0, 0, 0.03);
          padding: 4px 12px;
          border-radius: 6px;
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        .progress-bar-container {
          width: 280px;
          height: 6px;
          background: rgba(0, 0, 0, 0.06);
          border-radius: 3px;
          overflow: hidden;
          margin-top: 4px;
        }

        .progress-bar-fill {
          height: 100%;
          background: #000000;
          border-radius: 3px;
          transition: width 0.15s ease-out;
        }

        .progress-percentage {
          font-size: 0.8rem;
          font-weight: 600;
          color: #000000;
        }

        /* Success wrapper */
        .success-icon-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(0, 0, 0, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
        }

        .parsed-file-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-primary);
          background: rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(0, 0, 0, 0.08);
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .upload-error {
          margin-top: 20px;
          justify-content: center;
        }
      `}</style>
    </div>
  );
};

export default FileUploader;
