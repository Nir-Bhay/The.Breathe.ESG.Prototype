import React, { useState } from 'react';
import DataTable from '../components/DataTable';

const ReviewPage = () => {
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [editingRow, setEditingRow] = useState(null);
  
  // Realistic initial mock ESG entries
  const [ledgerEntries, setLedgerEntries] = useState([
    {
      id: 'ent-1',
      date: '2026-05-18',
      facility: 'Munich Manufacturing Plant',
      scope: 2,
      activityType: 'Electricity Purchase',
      description: 'Main production facility grid energy',
      value: 124000,
      unit: 'kWh',
      emissions: 43.4, // calculated using 0.00035 factor
      qualityTier: 'A',
      status: 'pending',
      source: 'Munich_Energy_SmartMeter_Q1.json'
    },
    {
      id: 'ent-2',
      date: '2026-05-17',
      facility: 'Austin R&D Datacenter',
      scope: 2,
      activityType: 'Electricity Purchase',
      description: 'Server farm electricity bills',
      value: 98500,
      unit: 'kWh',
      emissions: 34.48,
      qualityTier: 'A',
      status: 'verified',
      source: 'Austin_Energy_Inv_429.pdf'
    },
    {
      id: 'ent-3',
      date: '2026-05-15',
      facility: 'São Paulo Distribution Center',
      scope: 1,
      activityType: 'Diesel Combustion',
      description: 'Fleet transport diesel usage',
      value: 3400,
      unit: 'Liters',
      emissions: 9.11, // calculated using 0.00268 factor
      qualityTier: 'B',
      status: 'pending',
      source: 'BR_Diesel_Receipts_May.csv'
    },
    {
      id: 'ent-4',
      date: '2026-05-12',
      facility: 'Austin R&D Datacenter',
      scope: 1,
      activityType: 'Natural Gas',
      description: 'Office boiler combustion heating',
      value: 12500,
      unit: 'm3',
      emissions: 25.25, // calculated using 0.00202 factor
      qualityTier: 'A',
      status: 'verified',
      source: 'TX_Gas_Inv_5521.pdf'
    },
    {
      id: 'ent-5',
      date: '2026-05-10',
      facility: 'Global Corporate Office',
      scope: 3,
      activityType: 'Business Travel',
      description: 'Corporate airline flights',
      value: 85200,
      unit: 'Passenger km',
      emissions: 15.34, // calculated using 0.00018 factor
      qualityTier: 'C',
      status: 'pending',
      source: 'Amex_Travel_Tracker_FY26.xlsx'
    },
    {
      id: 'ent-6',
      date: '2026-05-09',
      facility: 'Singapore HQ Complex',
      scope: 2,
      activityType: 'Electricity Purchase',
      description: 'Office HVAC & electrical grid',
      value: 41200,
      unit: 'kWh',
      emissions: 14.42,
      qualityTier: 'A',
      status: 'verified',
      source: 'SG_Power_SmartMeter.json'
    },
    {
      id: 'ent-7',
      date: '2026-05-06',
      facility: 'Munich Manufacturing Plant',
      scope: 1,
      activityType: 'Natural Gas',
      description: 'Production furnace burner heating',
      value: 45000,
      unit: 'm3',
      emissions: 90.9,
      qualityTier: 'A',
      status: 'pending',
      source: 'DE_Gas_Meter_Ingest.csv'
    },
    {
      id: 'ent-8',
      date: '2026-05-02',
      facility: 'São Paulo Distribution Center',
      scope: 3,
      activityType: 'Logistical Freight',
      description: 'Outbound carrier truck freight transport',
      value: 380000,
      unit: 'Tonne km',
      emissions: 68.4,
      qualityTier: 'C',
      status: 'verified',
      source: 'DHL_Logistics_Invoice.xlsx'
    }
  ]);

  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleApprove = (id) => {
    setLedgerEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, status: 'verified' } : entry))
    );
    // Add custom audit log dispatch here
    triggerToast('Activity record verified & cryptographically signed on ledger.');
  };

  const handleFlag = (id) => {
    setLedgerEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, status: 'failed' } : entry))
    );
    triggerToast('Data entry flagged. Auditor review requested.', 'error');
  };

  const handleEditClick = (row) => {
    setEditingRow({ ...row });
  };

  const calculateEmissions = (type, value) => {
    const activityType = type.toLowerCase();
    let factor = 0.00035; // Default grid electricity

    if (activityType.includes('gas') || activityType.includes('combustion')) {
      factor = 0.00202; // Natural Gas
    } else if (activityType.includes('diesel') || activityType.includes('fleet')) {
      factor = 0.00268; // Diesel
    } else if (activityType.includes('travel') || activityType.includes('freight') || activityType.includes('logistics')) {
      factor = 0.00018; // Logistics/Travel
    }

    return parseFloat((value * factor).toFixed(2));
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const updatedEmissions = calculateEmissions(editingRow.activityType, editingRow.value);

    setLedgerEntries((prev) =>
      prev.map((entry) =>
        entry.id === editingRow.id
          ? { ...editingRow, emissions: updatedEmissions, status: 'pending' } // reset status to pending after edit
          : entry
      )
    );

    setEditingRow(null);
    triggerToast('Entry updated successfully. Carbon footprint re-calculated and queued for approval.');
  };

  return (
    <div className="review-page-wrapper">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Review & Audit Hub</h1>
          <p className="subtitle">Examine automated emission conversions, verify primary activity bills, and sign ledger updates</p>
        </div>
      </header>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`toast alert alert-${toast.type}`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          {toast.message}
        </div>
      )}

      {/* Main Data Table */}
      <DataTable
        data={ledgerEntries}
        onApprove={handleApprove}
        onFlag={handleFlag}
        onEdit={handleEditClick}
      />

      {/* Edit Entry Glass Modal */}
      {editingRow && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content animate-pop">
            <div className="modal-header">
              <h3>Edit Activity Ledger Entry</h3>
              <button className="close-btn" onClick={() => setEditingRow(null)}>×</button>
            </div>

            <form onSubmit={handleSaveEdit} className="modal-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Facility / Site</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingRow.facility}
                    onChange={(e) => setEditingRow({ ...editingRow, facility: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Scope</label>
                  <select
                    className="form-control"
                    value={editingRow.scope}
                    onChange={(e) => setEditingRow({ ...editingRow, scope: parseInt(e.target.value) })}
                  >
                    <option value="1">Scope 1 (Direct)</option>
                    <option value="2">Scope 2 (Indirect)</option>
                    <option value="3">Scope 3 (Value Chain)</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Activity Type</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingRow.activityType}
                    onChange={(e) => setEditingRow({ ...editingRow, activityType: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Fidelity Tier</label>
                  <select
                    className="form-control"
                    value={editingRow.qualityTier}
                    onChange={(e) => setEditingRow({ ...editingRow, qualityTier: e.target.value })}
                  >
                    <option value="A">Tier A: Primary Smart Meter / Bill</option>
                    <option value="B">Tier B: Verified Supplier Invoice</option>
                    <option value="C">Tier C: Estimate / Proxy data</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input
                    type="number"
                    className="form-control"
                    value={editingRow.value}
                    onChange={(e) => setEditingRow({ ...editingRow, value: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingRow.unit}
                    onChange={(e) => setEditingRow({ ...editingRow, unit: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description / Context</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={editingRow.description}
                  onChange={(e) => setEditingRow({ ...editingRow, description: e.target.value })}
                ></textarea>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingRow(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Apply & Recalculate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .review-page-wrapper {
          position: relative;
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

        /* Toast positioning */
        .toast {
          position: fixed;
          top: 30px;
          right: 30px;
          z-index: 999;
          width: auto;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideIn {
          from { transform: translateX(120%); }
          to { transform: translateX(0); }
        }

        /* Modal specific styling */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(11, 15, 25, 0.8);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 900;
          padding: 20px;
        }

        .modal-content {
          width: 100%;
          max-width: 600px;
          padding: 32px;
          position: relative;
        }

        .animate-pop {
          animation: pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes pop {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .modal-header h3 {
          font-size: 1.2rem;
          font-weight: 700;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 1.8rem;
          cursor: pointer;
          transition: var(--transition-smooth);
          line-height: 1;
        }

        .close-btn:hover {
          color: var(--text-primary);
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 20px;
        }

        textarea.form-control {
          resize: none;
        }

        @media (max-width: 768px) {
          .form-row-2 {
            grid-template-columns: 1fr;
          }
          .modal-content {
            padding: 24px 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default ReviewPage;
