import React, { useState } from 'react';
import FileUploader from '../components/FileUploader';

const UploadPage = () => {
  const [recentUploads, setRecentUploads] = useState([
    { id: 'upl-1', name: 'Q1_Munich_Electricity_Utility.csv', date: '2026-05-12', size: '142 KB', entries: 35, status: 'verified' },
    { id: 'upl-2', name: 'Fleet_Diesel_Reimbursement_Log.xlsx', date: '2026-05-10', size: '94 KB', entries: 18, status: 'verified' },
    { id: 'upl-3', name: 'Austin_NaturalGas_Submeter_May.json', date: '2026-05-08', size: '210 KB', entries: 42, status: 'verified' },
    { id: 'upl-4', name: 'Q1_Scope3_Logistics_DHL_Staged.csv', date: '2026-05-27', size: '412 KB', entries: 124, status: 'pending' }
  ]);

  const handleUploadSuccess = (fileName) => {
    // Generate a realistic mock upload entry
    const newUpload = {
      id: `upl-${recentUploads.length + 1}`,
      name: fileName,
      date: new Date().toISOString().split('T')[0],
      size: `${Math.floor(Math.random() * 300) + 50} KB`,
      entries: Math.floor(Math.random() * 80) + 10,
      status: 'pending'
    };

    setRecentUploads((prev) => [newUpload, ...prev]);
  };

  return (
    <div className="upload-page-wrapper">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Data Ingestion Hub</h1>
          <p className="subtitle">Upload utility bills, ledger exports, or smart meter sensor logs to calculate carbon equivalents</p>
        </div>
      </header>

      <div className="upload-grid">
        {/* Main Uploader Box */}
        <div className="uploader-section">
          <FileUploader onUploadSuccess={handleUploadSuccess} />

          {/* Guidelines Glass Card */}
          <div className="glass-card instructions-card">
            <h3>Ingestion & Verification Guidelines</h3>
            <ul className="guidelines-list">
              <li>
                <div className="bullet-number">1</div>
                <div>
                  <strong>Activity Log Columns:</strong> Ensure sheets contain mandatory headers: <code>facility</code>, <code>date</code>, <code>activityType</code> (e.g. Electricity, Natural Gas, Diesel), <code>value</code>, and <code>unit</code>.
                </div>
              </li>
              <li>
                <div className="bullet-number">2</div>
                <div>
                  <strong>Dynamic Mappings:</strong> The engine automatically maps fuel consumption to corresponding GHG emission factors (Defra, EPA, or IEA datasets depending on geographic location).
                </div>
              </li>
              <li>
                <div className="bullet-number">3</div>
                <div>
                  <strong>Ledger Verification:</strong> Once ingested, data is staged in the <strong>Review Hub</strong> as "Pending". Audit approvals will persist them to the ledger.
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Template Downloads & Upload History */}
        <div className="history-section">
          {/* Template Downloads Card */}
          <div className="glass-card templates-card">
            <h3>Standard Schema Templates</h3>
            <p className="subtitle">Download standard templates to format your company's ESG activity data</p>
            <div className="template-links">
              <a href="#csv" className="template-download-item">
                <div className="file-icon csv">CSV</div>
                <div className="template-info">
                  <strong>Activity Ingestion Template</strong>
                  <span>Standard CSV format (5.4 KB)</span>
                </div>
                <span className="dl-icon">↓</span>
              </a>
              <a href="#json" className="template-download-item">
                <div className="file-icon json">JSON</div>
                <div className="template-info">
                  <strong>Facility Smart Meter Schema</strong>
                  <span>JSON sensor streaming schema (8.2 KB)</span>
                </div>
                <span className="dl-icon">↓</span>
              </a>
            </div>
          </div>

          {/* Recent Ingestion History Card */}
          <div className="glass-card history-card">
            <h3>Recent Activity Ingestions</h3>
            <p className="subtitle">Trail of recently parsed files staged for review</p>
            <div className="history-list">
              {recentUploads.map((upload) => (
                <div key={upload.id} className="history-item">
                  <div className="history-item-details">
                    <div className="file-title-row">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <h4 className="file-title">{upload.name}</h4>
                    </div>
                    <div className="file-meta">
                      <span>{upload.date}</span>
                      <span>•</span>
                      <span>{upload.size}</span>
                      <span>•</span>
                      <span className="entries-count">{upload.entries} entries parsed</span>
                    </div>
                  </div>
                  <span className={`status-tag ${upload.status}`}>
                    {upload.status === 'verified' ? 'Verified' : 'Reviewing'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .upload-page-wrapper {
          animation: fadeIn 0.4s ease-out;
        }

        .page-header {
          margin-bottom: 32px;
        }

        .page-header h1 {
          font-size: 1.85rem;
          font-weight: 800;
          letter-spacing: -0.03em;
        }

        .page-header .subtitle {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-top: 4px;
        }

        .upload-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 24px;
        }

        .uploader-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .instructions-card h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 20px;
        }

        .guidelines-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .guidelines-list li {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          font-size: 0.85rem;
          line-height: 1.5;
          color: var(--text-secondary);
        }

        .guidelines-list li strong {
          color: var(--text-primary);
          display: block;
          margin-bottom: 2px;
        }

        .guidelines-list li code {
          background: rgba(255, 255, 255, 0.05);
          color: var(--accent-emerald);
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.78rem;
        }

        .bullet-number {
          background: rgba(16, 185, 129, 0.1);
          color: var(--accent-emerald);
          font-weight: 700;
          font-size: 0.75rem;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(16, 185, 129, 0.25);
          flex-shrink: 0;
        }

        /* Templates downloads styling */
        .history-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .templates-card h3, .history-card h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .templates-card .subtitle, .history-card .subtitle {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-bottom: 20px;
        }

        .template-links {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .template-download-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--border-radius-md);
          text-decoration: none;
          color: var(--text-primary);
          transition: var(--transition-smooth);
        }

        .template-download-item:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.08);
          transform: translateY(-1px);
        }

        .file-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.02em;
        }

        .file-icon.csv {
          background: rgba(16, 185, 129, 0.1);
          color: var(--accent-emerald);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .file-icon.json {
          background: rgba(0, 0, 0, 0.05);
          color: var(--text-primary);
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .template-info {
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .template-info strong {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .template-info span {
          font-size: 0.72rem;
          color: var(--text-secondary);
        }

        .dl-icon {
          color: var(--text-muted);
          font-weight: 700;
          font-size: 1.1rem;
        }

        .template-download-item:hover .dl-icon {
          color: var(--accent-emerald);
        }

        /* Recent history history items */
        .history-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--border-radius-md);
          transition: var(--transition-smooth);
        }

        .history-item:hover {
          background: rgba(255, 255, 255, 0.03);
          border-color: rgba(255, 255, 255, 0.08);
        }

        .history-item-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .file-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .file-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .file-meta {
          display: flex;
          gap: 8px;
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .entries-count {
          color: var(--text-secondary);
          font-weight: 500;
        }

        .status-tag {
          font-size: 0.68rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .status-tag.verified {
          background: rgba(16, 185, 129, 0.1);
          color: var(--accent-emerald);
          border: 1px solid rgba(16, 185, 129, 0.15);
        }

        .status-tag.pending {
          background: rgba(0, 0, 0, 0.05);
          color: var(--text-primary);
          border: 1px solid rgba(0, 0, 0, 0.15);
        }

        @media (max-width: 1024px) {
          .upload-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default UploadPage;
