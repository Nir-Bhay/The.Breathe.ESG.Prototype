import React from 'react';

const QualityBadge = ({ score }) => {
  const getBadgeConfig = () => {
    switch (score?.toUpperCase()) {
      case 'A':
      case 'HIGH':
        return {
          bg: 'rgba(36, 177, 71, 0.05)',
          color: '#1E943B',
          border: '1px solid rgba(36, 177, 71, 0.15)',
          label: 'Tier A: High Fidelity',
          desc: 'Primary utility bill or smart meter reading'
        };
      case 'B':
      case 'MEDIUM':
        return {
          bg: 'rgba(0, 0, 0, 0.03)',
          color: '#1D1D1F',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          label: 'Tier B: Medium Fidelity',
          desc: 'Verified supplier invoice or activity receipt'
        };
      case 'C':
      case 'LOW':
        return {
          bg: 'rgba(255, 149, 0, 0.05)',
          color: '#C97D00',
          border: '1px solid rgba(255, 149, 0, 0.15)',
          label: 'Tier C: Estimated',
          desc: 'Calculated using industry average factors'
        };
      default:
        return {
          bg: 'rgba(0, 0, 0, 0.02)',
          color: '#86868B',
          border: '1px solid rgba(0, 0, 0, 0.06)',
          label: score || 'Unknown',
          desc: 'Unclassified data quality'
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <div className="quality-badge-container" title={config.desc} style={{ display: 'inline-flex' }}>
      <span className="quality-badge" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 8px',
        borderRadius: '6px',
        fontSize: '0.72rem',
        fontWeight: '700',
        background: config.bg,
        color: config.color,
        border: config.border,
        letterSpacing: '0.02em'
      }}>
        {config.label}
      </span>
    </div>
  );
};

export default QualityBadge;
