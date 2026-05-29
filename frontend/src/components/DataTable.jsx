import React, { useState } from 'react';
import StatusPill from './StatusPill';
import QualityBadge from './QualityBadge';

const DataTable = ({ data, onApprove, onFlag, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Handles sort toggles
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Filter data based on search, scopes, and statuses
  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.facility.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.activityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.source.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesScope = scopeFilter === 'all' || item.scope.toString() === scopeFilter;
    const matchesStatus = statusFilter === 'all' || item.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesScope && matchesStatus;
  });

  // Sort filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (sortField === 'date') {
      valA = new Date(a.date);
      valB = new Date(b.date);
    }

    if (typeof valA === 'string') {
      return sortDirection === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    } else {
      return sortDirection === 'asc'
        ? valA - valB
        : valB - valA;
    }
  });

  // Paginated view
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);

  const getScopeStyles = (scope) => {
    switch (scope.toString()) {
      case '1':
        return {
          borderColor: 'rgba(0, 0, 0, 0.12)',
          color: '#1D1D1F',
          background: 'rgba(0, 0, 0, 0.03)',
        };
      case '2':
        return {
          borderColor: 'rgba(107, 114, 128, 0.15)',
          color: '#4B5563',
          background: 'rgba(107, 114, 128, 0.04)',
        };
      case '3':
        return {
          borderColor: 'rgba(156, 163, 175, 0.15)',
          color: '#6B7280',
          background: 'rgba(156, 163, 175, 0.04)',
        };
      default:
        return {
          borderColor: 'rgba(0, 0, 0, 0.06)',
          color: 'var(--text-muted)',
          background: 'rgba(0, 0, 0, 0.01)',
        };
    }
  };

  return (
    <div className="data-table-container">
      {/* Table controls */}
      <div className="table-controls glass-card">
        <div className="search-box">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--text-muted)" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search facility, resource type, source..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div className="filters">
          <div className="filter-group">
            <label>Scope</label>
            <select value={scopeFilter} onChange={(e) => { setScopeFilter(e.target.value); setCurrentPage(1); }}>
              <option value="all">All Scopes</option>
              <option value="1">Scope 1 (Direct)</option>
              <option value="2">Scope 2 (Indirect)</option>
              <option value="3">Scope 3 (Value Chain)</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Status</label>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
              <option value="all">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="failed">Flagged</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-wrapper glass-card">
        <table className="custom-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('date')} className="sortable">
                Date {sortField === 'date' && (sortDirection === 'asc' ? '▲' : '▼')}
              </th>
              <th onClick={() => handleSort('facility')} className="sortable">
                Facility / Site {sortField === 'facility' && (sortDirection === 'asc' ? '▲' : '▼')}
              </th>
              <th>Scope</th>
              <th>Activity Category</th>
              <th onClick={() => handleSort('value')} className="sortable align-right">
                Quantity {sortField === 'value' && (sortDirection === 'asc' ? '▲' : '▼')}
              </th>
              <th onClick={() => handleSort('emissions')} className="sortable align-right">
                Carbon Footprint {sortField === 'emissions' && (sortDirection === 'asc' ? '▲' : '▼')}
              </th>
              <th>Fidelity</th>
              <th>Status</th>
              <th className="align-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length > 0 ? (
              currentItems.map((row) => (
                <tr key={row.id}>
                  <td>{row.date}</td>
                  <td>
                    <div className="facility-cell">
                      <span className="facility-name">{row.facility}</span>
                      <span className="source-ref">{row.source}</span>
                    </div>
                  </td>
                  <td>
                    <span className="scope-indicator" style={getScopeStyles(row.scope)}>
                      Scope {row.scope}
                    </span>
                  </td>
                  <td>
                    <div className="activity-type-desc">
                      <span className="main">{row.activityType}</span>
                      <span className="sub">{row.description}</span>
                    </div>
                  </td>
                  <td className="align-right font-mono">
                    {row.value.toLocaleString()} <span className="unit-label">{row.unit}</span>
                  </td>
                  <td className="align-right font-mono highlight-emissions">
                    {row.emissions.toLocaleString()} <span className="unit-label">tCO2e</span>
                  </td>
                  <td>
                    <QualityBadge score={row.qualityTier} />
                  </td>
                  <td>
                    <StatusPill status={row.status} />
                  </td>
                  <td>
                    <div className="actions-wrapper">
                      {row.status.toLowerCase() === 'pending' && (
                        <>
                          <button
                            className="action-btn approve-btn"
                            title="Verify and Approve Calculation"
                            onClick={() => onApprove(row.id)}
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </button>
                          <button
                            className="action-btn reject-btn"
                            title="Flag and Request Audit"
                            onClick={() => onFlag(row.id)}
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                              <line x1="12" y1="9" x2="12" y2="13" />
                              <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                          </button>
                        </>
                      )}
                      <button
                        className="action-btn edit-btn"
                        title="Edit Values"
                        onClick={() => onEdit(row)}
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="no-data-cell">
                  No records match the active search and filter constraints.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Table footer / Pagination */}
        {totalPages > 1 && (
          <div className="table-pagination">
            <span className="showing-entries">
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedData.length)} of {sortedData.length} records
            </span>
            <div className="pagination-buttons">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={`page-num ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .table-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          gap: 16px;
          flex-wrap: wrap;
          padding: 16px 24px;
        }

        .search-box {
          display: flex;
          align-items: center;
          background: rgba(0, 0, 0, 0.02);
          border: 1px solid rgba(0, 0, 0, 0.08);
          border-radius: var(--border-radius-md);
          padding: 8px 14px;
          width: 380px;
          gap: 10px;
          transition: var(--transition-smooth);
        }

        .search-box:focus-within {
          border-color: #000000;
          background: #FFFFFF;
          box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.04);
        }

        .search-box input {
          background: transparent;
          border: none;
          color: var(--text-primary);
          outline: none;
          width: 100%;
          font-size: 0.88rem;
        }

        .search-box input::placeholder {
          color: var(--text-muted);
        }

        .filters {
          display: flex;
          gap: 16px;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .filter-group label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .filter-group select {
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          background: rgba(0, 0, 0, 0.03) url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2386868B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='4 6 8 10 12 6'/></svg>") no-repeat right 12px center;
          background-size: 12px;
          border: 1px solid rgba(0, 0, 0, 0.06);
          color: var(--text-primary);
          padding: 8px 36px 8px 14px;
          border-radius: 8px;
          outline: none;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition-smooth);
        }

        .filter-group select:focus {
          border-color: #000000;
          background-color: #FFFFFF;
          box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.04);
        }

        /* Table Specifics */
        .table-wrapper {
          padding: 0;
          overflow: hidden;
        }

        .custom-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.88rem;
          text-align: left;
        }

        .custom-table th {
          background: #FFFFFF;
          color: var(--text-secondary);
          font-weight: 500;
          text-transform: uppercase;
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          padding: 16px 24px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        }

        .custom-table th.sortable {
          cursor: pointer;
          user-select: none;
          transition: var(--transition-smooth);
        }

        .custom-table th.sortable:hover {
          color: #000000;
          background: rgba(0, 0, 0, 0.02);
        }

        .custom-table td {
          padding: 18px 24px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.04);
          color: var(--text-primary);
          vertical-align: middle;
          background: #FFFFFF;
        }

        .custom-table tr:last-child td {
          border-bottom: none;
        }

        .custom-table tbody tr {
          transition: background-color 0.2s cubic-bezier(0.25, 0.8, 0.25, 1);
        }

        .custom-table tbody tr:hover td {
          background: rgba(0, 0, 0, 0.01);
        }

        .facility-cell {
          display: flex;
          flex-direction: column;
        }

        .facility-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .source-ref {
          font-size: 0.72rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .scope-indicator {
          font-size: 0.72rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 6px;
          border: 1px solid;
          text-transform: uppercase;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          letter-spacing: 0.03em;
        }

        .activity-type-desc {
          display: flex;
          flex-direction: column;
        }

        .activity-type-desc .main {
          font-weight: 500;
        }

        .activity-type-desc .sub {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .align-right {
          text-align: right;
        }

        .align-center {
          text-align: center;
        }

        .font-mono {
          font-family: 'SFMono-Regular', Consolas, "Liberation Mono", Menlo, monospace;
          font-size: 0.84rem;
          letter-spacing: -0.01em;
        }

        .unit-label {
          color: var(--text-muted);
          font-size: 0.75rem;
          margin-left: 2px;
          font-weight: 400;
        }

        .highlight-emissions {
          color: var(--text-primary);
          font-weight: 600;
        }

        .no-data-cell {
          text-align: center;
          padding: 48px !important;
          color: var(--text-muted);
          font-size: 0.95rem;
        }

        /* Actions styling */
        .actions-wrapper {
          display: flex;
          gap: 6px;
          justify-content: center;
          align-items: center;
        }

        .action-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 1px solid transparent;
          transition: var(--transition-smooth);
          background: transparent;
        }

        .approve-btn {
          background: rgba(36, 177, 71, 0.05);
          color: #1E943B;
          border: 1px solid rgba(36, 177, 71, 0.15);
        }

        .approve-btn:hover {
          background: #1E943B;
          color: #FFFFFF;
          border-color: #1E943B;
          box-shadow: 0 4px 10px rgba(36, 177, 71, 0.15);
        }

        .reject-btn {
          background: rgba(255, 59, 48, 0.05);
          color: #FF3B30;
          border: 1px solid rgba(255, 59, 48, 0.15);
        }

        .reject-btn:hover {
          background: #FF3B30;
          color: #FFFFFF;
          border-color: #FF3B30;
          box-shadow: 0 4px 10px rgba(255, 59, 48, 0.15);
        }

        .edit-btn {
          background: rgba(0, 0, 0, 0.02);
          color: var(--text-secondary);
          border: 1px solid rgba(0, 0, 0, 0.08);
        }

        .edit-btn:hover {
          background: #000000;
          color: #FFFFFF;
          border-color: #000000;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
        }

        /* Pagination style */
        .table-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          border-top: 1px solid rgba(0, 0, 0, 0.06);
          background: #FFFFFF;
        }

        .showing-entries {
          color: var(--text-muted);
          font-size: 0.8rem;
        }

        .pagination-buttons {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .page-num {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: 600;
          background: transparent;
          border: 1px solid transparent;
          color: var(--text-secondary);
          border-radius: 6px;
          cursor: pointer;
          transition: var(--transition-smooth);
        }

        .page-num:hover {
          background: rgba(0, 0, 0, 0.03);
          color: #000000;
        }

        .page-num.active {
          background: rgba(0, 0, 0, 0.05);
          color: #000000;
          border: 1px solid rgba(0, 0, 0, 0.15);
        }

        .btn-sm {
          padding: 6px 12px;
          font-size: 0.78rem;
          border-radius: 6px;
        }

        @media (max-width: 1024px) {
          .table-controls {
            flex-direction: column;
            align-items: stretch;
          }
          .search-box {
            width: 100%;
          }
          .filters {
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default DataTable;
