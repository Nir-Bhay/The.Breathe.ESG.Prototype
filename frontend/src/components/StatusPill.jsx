import React from 'react';

const StatusPill = ({ status }) => {
  const getStatusStyles = () => {
    switch (status?.toLowerCase()) {
      case 'verified':
      case 'active':
        return {
          background: 'rgba(48, 209, 88, 0.12)',
          color: '#30D158',
          border: '1px solid rgba(48, 209, 88, 0.25)',
          text: 'Verified'
        };
      case 'pending':
      case 'in_progress':
        return {
          background: 'rgba(0, 0, 0, 0.05)',
          color: 'var(--text-primary)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          text: 'Pending Review'
        };
      case 'failed':
      case 'rejected':
      case 'error':
        return {
          background: 'rgba(0, 0, 0, 0.08)',
          color: 'var(--text-primary)',
          border: '1px solid rgba(0, 0, 0, 0.15)',
          text: 'Flagged / Failed'
        };
      default:
        return {
          background: 'rgba(0, 0, 0, 0.05)',
          color: 'var(--text-primary)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          text: status || 'Unknown'
        };
    }
  };

  const config = getStatusStyles();

  return (
    <span className="status-pill" style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      background: config.background,
      color: config.color,
      border: config.border,
      width: 'fit-content'
    }}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: config.color
      }}></span>
      {config.text}
    </span>
  );
};

export default StatusPill;
