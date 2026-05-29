import React, { useState } from 'react';

const AuditLogPage = () => {
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  // Realistic mock cryptographic ledger audit entries
  const [logs, setLogs] = useState([
    {
      id: 'log-872',
      timestamp: '2026-05-28 15:42:01',
      actor: 'Sarah Jenkins (CSO)',
      action: 'APPROVED_CALCULATION',
      facility: 'Singapore HQ Complex',
      details: 'Approved Scope 2 Electricity Purchase (41,200 kWh / 14.42 tCO2e)',
      hash: 'sha256:07a9b83f...c8901eef',
      blockId: '#1872',
      status: 'sealed'
    },
    {
      id: 'log-871',
      timestamp: '2026-05-27 18:10:44',
      actor: 'System Ingest Pipeline',
      action: 'INGESTED_DOCUMENT',
      facility: 'Global Corporate Office',
      details: 'Ingested Q1_Scope3_Logistics_DHL_Staged.csv (124 records parsed)',
      hash: 'sha256:f772e01a...8b991662',
      blockId: '#1871',
      status: 'staged'
    },
    {
      id: 'log-870',
      timestamp: '2026-05-26 10:24:19',
      actor: 'Marcus Vance (Auditor)',
      action: 'FLAGGED_RECORD',
      facility: 'São Paulo Distribution Center',
      details: 'Flagged Scope 1 Diesel Combustion: Invoice variance exceeds 15% tolerance threshold',
      hash: 'sha256:3cd9e120...002bbd61',
      blockId: '#1870',
      status: 'sealed'
    },
    {
      id: 'log-869',
      timestamp: '2026-05-25 11:32:00',
      actor: 'Sarah Jenkins (CSO)',
      action: 'EDITED_RECORD',
      facility: 'Munich Manufacturing Plant',
      details: 'Modified consumption quantity from 50,000 m3 to 45,000 m3 based on corrected utility bill',
      hash: 'sha256:9f2c818a...ee77a21f',
      blockId: '#1869',
      status: 'sealed'
    },
    {
      id: 'log-868',
      timestamp: '2026-05-24 09:15:33',
      actor: 'System Ingest Pipeline',
      action: 'INGESTED_DOCUMENT',
      facility: 'Munich Manufacturing Plant',
      details: 'Ingested Munich_Energy_SmartMeter_Q1.json (35 records parsed)',
      hash: 'sha256:bb012ff8...6651da88',
      blockId: '#1868',
      status: 'sealed'
    },
    {
      id: 'log-867',
      timestamp: '2026-05-22 14:02:11',
      actor: 'Sarah Jenkins (CSO)',
      action: 'APPROVED_CALCULATION',
      facility: 'Austin R&D Datacenter',
      details: 'Approved Scope 1 Natural Gas combustion calculations (12,500 m3 / 25.25 tCO2e)',
      hash: 'sha256:c029abf5...bb01ea89',
      blockId: '#1867',
      status: 'sealed'
    }
  ]);

  const verifyLedgerIntegrity = () => {
    setVerifying(true);
    setVerificationResult(null);

    // Simulate cryptographic validation pass
    setTimeout(() => {
      setVerifying(false);
      setVerificationResult({
        success: true,
        blockCount: logs.length,
        hashMatch: '0x1A2B3C4D5E6F7A8B9C0D',
        timestamp: new Date().toLocaleTimeString(),
        message: 'Cryptographic ledger chain integrity verified. Zero anomalies or tampered blocks detected.'
      });
    }, 1500);
  };

  return (
    <div className="audit-page-wrapper">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Immutable Audit Ledger</h1>
          <p className="subtitle">Trace verifiable logs, cryptographic transaction blocks, and action trails for corporate disclosures</p>
        </div>
        <button
          className="btn btn-primary verify-ledger-btn"
          onClick={verifyLedgerIntegrity}
          disabled={verifying}
        >
          {verifying ? (
            <>
              <span className="spinner"></span>
              Hashing Chain Blocks...
            </>
          ) : (
            'Verify Ledger Integrity'
          )}
        </button>
      </header>

      {/* Cryptographic check result box */}
      {verificationResult && (
        <div className="alert alert-success ledger-result-alert animate-pop">
          <div className="alert-content-wrapper">
            <div className="shield-icon-circle">✓</div>
            <div>
              <strong>{verificationResult.message}</strong>
              <div className="ledger-details-meta">
                <span>Verified blocks: {verificationResult.blockCount}</span>
                <span>•</span>
                <span>Root Merkle Root Hash: <code>{verificationResult.hashMatch}</code></span>
                <span>•</span>
                <span>Verified at: {verificationResult.timestamp}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main logs timeline grid */}
      <div className="glass-card logs-table-card">
        <div className="logs-table-header">
          <h3>ESG Verification Timeline</h3>
          <p className="subtitle">Sealed block logs demonstrating proof-of-work compliance</p>
        </div>

        <div className="logs-list">
          {logs.map((log) => (
            <div key={log.id} className="log-item">
              <div className="log-badge-column">
                <span className={`action-badge ${log.action.toLowerCase()}`}>
                  {log.action.replace('_', ' ')}
                </span>
                <span className="block-number">{log.blockId}</span>
              </div>
              <div className="log-main-column">
                <div className="log-actor-row">
                  <span className="actor-name">{log.actor}</span>
                  <span className="log-time">{log.timestamp}</span>
                </div>
                <h4 className="log-facility">{log.facility}</h4>
                <p className="log-details">{log.details}</p>
                <div className="log-hash-row">
                  <span className="hash-label">Ledger Block Signature</span>
                  <code className="hash-code">{log.hash}</code>
                </div>
              </div>
              <div className="log-status-column">
                <span className={`status-node ${log.status}`}>
                  {log.status === 'sealed' ? 'Sealed Block' : 'Open Buffer'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .audit-page-wrapper {
          animation: fadeIn 0.4s ease-out;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          flex-wrap: wrap;
          gap: 16px;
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

        .verify-ledger-btn {
          font-weight: 600;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top-color: #FFF;
          border-radius: 50%;
          display: inline-block;
          animation: spin 0.8s infinite linear;
          margin-right: 6px;
        }

        /* Verification shield box */
        .ledger-result-alert {
          margin-bottom: 24px;
          padding: 16px 24px;
        }

        .alert-content-wrapper {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .shield-icon-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid var(--accent-emerald);
          color: var(--accent-emerald);
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 1.1rem;
        }

        .ledger-details-meta {
          font-size: 0.76rem;
          color: var(--text-secondary);
          margin-top: 4px;
          display: flex;
          gap: 8px;
        }

        .ledger-details-meta code {
          background: rgba(255, 255, 255, 0.05);
          padding: 1px 6px;
          border-radius: 4px;
          color: var(--text-primary);
        }

        /* Logs visual tree elements */
        .logs-table-card {
          padding: 24px 0 0;
        }

        .logs-table-header {
          padding: 0 24px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .logs-table-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .logs-table-header .subtitle {
          color: var(--text-secondary);
          font-size: 0.8rem;
          margin-top: 2px;
        }

        .logs-list {
          display: flex;
          flex-direction: column;
        }

        .log-item {
          display: flex;
          padding: 20px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          transition: var(--transition-smooth);
          gap: 20px;
        }

        .log-item:hover {
          background: rgba(255, 255, 255, 0.01);
        }

        .log-item:last-child {
          border-bottom: none;
        }

        /* Badges columns */
        .log-badge-column {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 170px;
          flex-shrink: 0;
        }

        .action-badge {
          display: inline-flex;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          width: fit-content;
          border: 1px solid;
        }

        .action-badge.approved_calculation {
          background: rgba(16, 185, 129, 0.08);
          color: var(--accent-emerald);
          border-color: rgba(16, 185, 129, 0.2);
        }

        .action-badge.ingested_document {
          background: rgba(0, 0, 0, 0.05);
          color: var(--text-primary);
          border-color: rgba(0, 0, 0, 0.15);
        }

        .action-badge.flagged_record {
          background: rgba(0, 0, 0, 0.08);
          color: var(--text-primary);
          border-color: rgba(0, 0, 0, 0.2);
        }

        .action-badge.edited_record {
          background: rgba(0, 0, 0, 0.05);
          color: var(--text-primary);
          border-color: rgba(0, 0, 0, 0.15);
        }

        .block-number {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 600;
          font-family: monospace;
        }

        /* Main column text */
        .log-main-column {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .log-actor-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .actor-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .log-time {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .log-facility {
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .log-details {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.4;
          margin-top: 2px;
        }

        .log-hash-row {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
        }

        .hash-label {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--text-muted);
        }

        .hash-code {
          font-family: monospace;
          font-size: 0.7rem;
          background: rgba(11, 15, 25, 0.4);
          padding: 2px 8px;
          border-radius: 4px;
          color: var(--text-muted);
          border: 1px solid rgba(255, 255, 255, 0.03);
        }

        /* Status column */
        .log-status-column {
          width: 100px;
          display: flex;
          justify-content: flex-end;
          align-items: flex-start;
          flex-shrink: 0;
        }

        .status-node {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
          text-transform: uppercase;
        }

        .status-node.sealed {
          background: rgba(16, 185, 129, 0.1);
          color: var(--accent-emerald);
          border: 1px solid rgba(16, 185, 129, 0.15);
        }

        .status-node.staged {
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-muted);
          border: 1px solid rgba(255, 255, 255, 0.06);
        }

        @media (max-width: 768px) {
          .log-item {
            flex-direction: column;
            gap: 12px;
          }
          .log-badge-column {
            width: 100%;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
          .log-status-column {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default AuditLogPage;
