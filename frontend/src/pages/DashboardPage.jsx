import React, { useState, useEffect } from 'react';
import ScopeChart from '../components/ScopeChart';
import QualityBadge from '../components/QualityBadge';

const DashboardPage = () => {
  const [dataLoaded, setDataLoaded] = useState(false);

  // Realistic mock data matching 2026 enterprise carbon metrics
  const stats = [
    {
      title: 'Total Gross Footprint',
      value: '24,850',
      unit: 'tCO2e',
      trend: '-12.4%',
      trendDirection: 'down',
      desc: 'from Q1 prior period',
      colorClass: 'text-gradient'
    },
    {
      title: 'Scope 1 (Direct)',
      value: '8,420',
      unit: 'tCO2e',
      trend: '-8.1%',
      trendDirection: 'down',
      desc: 'Natural gas, vehicle fleet',
      colorClass: 'text-gradient-scope1'
    },
    {
      title: 'Scope 2 (Indirect)',
      value: '5,930',
      unit: 'tCO2e',
      trend: '-22.5%',
      trendDirection: 'down',
      desc: 'Purchased grid electricity',
      colorClass: 'text-gradient-scope2'
    },
    {
      title: 'Scope 3 (Value Chain)',
      value: '10,500',
      unit: 'tCO2e',
      trend: '+2.8%',
      trendDirection: 'up',
      desc: 'Upstream transport & travel',
      colorClass: 'text-gradient-scope3'
    }
  ];

  const monthlyTrendData = [
    { month: 'Jan', scope1: 680, scope2: 490, scope3: 820 },
    { month: 'Feb', scope1: 710, scope2: 450, scope3: 880 },
    { month: 'Mar', scope1: 650, scope2: 410, scope3: 790 },
    { month: 'Apr', scope1: 720, scope2: 520, scope3: 910 },
    { month: 'May', scope1: 790, scope2: 580, scope3: 950 },
    { month: 'Jun', scope1: 830, scope2: 610, scope3: 1020 },
    { month: 'Jul', scope1: 810, scope2: 590, scope3: 990 },
    { month: 'Aug', scope1: 780, scope2: 540, scope3: 940 },
    { month: 'Sep', scope1: 720, scope2: 480, scope3: 890 },
    { month: 'Oct', scope1: 690, scope2: 440, scope3: 830 },
    { month: 'Nov', scope1: 640, scope2: 390, scope3: 780 },
    { month: 'Dec', scope1: 610, scope2: 350, scope3: 740 }
  ];

  const distributionData = [
    { name: 'Scope 1', desc: 'Stationary Comb. & Fleet', value: 8420, percentage: 34, color: 'var(--scope-1)' },
    { name: 'Scope 2', desc: 'Electricity & Steam', value: 5930, percentage: 24, color: 'var(--scope-2)' },
    { name: 'Scope 3', desc: 'Suppliers & Logistical Transport', value: 10500, percentage: 42, color: 'var(--scope-3)' }
  ];

  const facilityLeaderboard = [
    { name: 'Munich Manufacturing Plant', intensity: '1.24 tCO2e/unit', status: 'Optimal', quality: 'A' },
    { name: 'Austin R&D Datacenter', intensity: '0.85 tCO2e/unit', status: 'Needs Renewables', quality: 'A' },
    { name: 'São Paulo Distribution Center', intensity: '2.41 tCO2e/unit', status: 'High Intensity', quality: 'B' },
    { name: 'Singapore HQ Complex', intensity: '0.32 tCO2e/unit', status: 'LEED Certified', quality: 'A' }
  ];

  const targetAlerts = [
    { title: 'Scope 2 Reduction Target', progress: 78, deadline: 'Dec 2026', desc: 'Target: Reduce electricity emissions by 25%' },
    { title: 'Scope 3 Supply Chain Audit', progress: 42, deadline: 'Sep 2026', desc: 'Target: Verify 80% primary supplier emissions' }
  ];

  useEffect(() => {
    // Simulate minor entry animation delay
    const timer = setTimeout(() => setDataLoaded(true), 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`dashboard-wrapper ${dataLoaded ? 'loaded' : ''}`}>
      {/* Page Header */}
      <header className="dashboard-header">
        <div>
          <h1 className="text-gradient">ESG Operations Dashboard</h1>
          <p className="subtitle">Real-time carbon accounting, audit verification and scope breakdown analytics</p>
        </div>
        <div className="reporting-period-badge">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Reporting FY 2026
        </div>
      </header>

      {/* KPI Stats Grid */}
      <section className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="glass-card stat-card emerald-hover">
            <div className="stat-card-header">
              <span className="stat-title">{stat.title}</span>
              <span className={`stat-trend ${stat.trendDirection}`}>
                {stat.trend}
              </span>
            </div>
            <div className="stat-value-container">
              <h2 className={stat.colorClass}>{stat.value}</h2>
              <span className="stat-unit">{stat.unit}</span>
            </div>
            <p className="stat-desc">{stat.desc} <span className="trend-muted">{stat.desc ? '•' : ''} {stat.desc ? stat.desc : ''} {stat.desc ? '' : stat.desc}</span> {stat.desc && stat.desc.includes('from') ? '' : stat.desc.includes('Natural') || stat.desc.includes('Purchased') || stat.desc.includes('Upstream') ? stat.desc.split(',')[0] : stat.desc} {stat.desc.includes('from') ? '' : stat.desc.includes('Natural') || stat.desc.includes('Purchased') || stat.desc.includes('Upstream') ? '' : stat.desc}</p>
            <div className="card-ambient-glow"></div>
          </div>
        ))}
      </section>

      {/* Recharts Container */}
      <section className="dashboard-charts">
        <ScopeChart timeData={monthlyTrendData} distributionData={distributionData} />
      </section>

      {/* Bento Grid: Leaderboard & Target Trackers */}
      <section className="bento-grid">
        {/* Facility Leaderboard */}
        <div className="glass-card bento-card leaderboard-card">
          <div className="card-header">
            <h3>Facility Carbon Intensity</h3>
            <p className="subtitle">Scope intensity per manufacturing unit equivalent</p>
          </div>
          <div className="leaderboard-list">
            {facilityLeaderboard.map((facility, index) => (
              <div key={index} className="leaderboard-item">
                <div className="facility-identity">
                  <span className="rank-num">0{index + 1}</span>
                  <div>
                    <h4>{facility.name}</h4>
                    <span className="facility-status-pill">{facility.status}</span>
                  </div>
                </div>
                <div className="facility-metrics">
                  <span className="intensity-val">{facility.intensity}</span>
                  <QualityBadge score={facility.quality} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Target Reduction Alert Cards */}
        <div className="glass-card bento-card targets-card">
          <div className="card-header">
            <h3>Sustainability Targets</h3>
            <p className="subtitle">Progress tracking for corporate ESG compliance</p>
          </div>
          <div className="targets-list">
            {targetAlerts.map((target, index) => (
              <div key={index} className="target-progress-item">
                <div className="target-progress-header">
                  <h4>{target.title}</h4>
                  <span className="deadline-badge">{target.deadline}</span>
                </div>
                <p className="target-desc">{target.desc}</p>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${target.progress}%` }}></div>
                </div>
                <div className="progress-details">
                  <span className="pct">{target.progress}% completed</span>
                  <span className="gap">{100 - target.progress}% to target</span>
                </div>
              </div>
            ))}

            {/* Micro-insight box */}
            <div className="insight-box">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--accent-emerald)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <div>
                <h5>Automatic Auditing Recommendation</h5>
                <p>Purchasing corporate offset offsets in Q3 could reduce your total footprint metric below target compliance thresholds.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .dashboard-wrapper {
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.4s ease-out, transform 0.4s ease-out;
        }

        .dashboard-wrapper.loaded {
          opacity: 1;
          transform: translateY(0);
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .dashboard-header h1 {
          font-size: 1.85rem;
          font-weight: 800;
          letter-spacing: -0.03em;
        }

        .dashboard-header .subtitle {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-top: 4px;
        }

        .reporting-period-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--border-radius-md);
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        /* KPI Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card {
          position: relative;
          overflow: hidden;
          padding: 22px 24px;
        }

        .stat-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .stat-title {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .stat-trend {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .stat-trend.down {
          background: rgba(16, 185, 129, 0.1);
          color: #34D399;
        }

        .stat-trend.up {
          background: rgba(239, 68, 68, 0.1);
          color: #F87171;
        }

        .stat-value-container {
          display: flex;
          align-items: baseline;
          gap: 6px;
          margin-bottom: 8px;
        }

        .stat-value-container h2 {
          font-size: 2.1rem;
          font-weight: 800;
          letter-spacing: -0.02em;
        }

        .stat-unit {
          color: var(--text-muted);
          font-size: 0.9rem;
          font-weight: 500;
        }

        .stat-desc {
          color: var(--text-muted);
          font-size: 0.76rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Bento Grid */
        .bento-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 20px;
        }

        .bento-card {
          padding: 24px;
        }

        .card-header {
          margin-bottom: 20px;
        }

        .card-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .card-header .subtitle {
          color: var(--text-secondary);
          font-size: 0.8rem;
        }

        /* Facility Leaderboard */
        .leaderboard-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .leaderboard-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--border-radius-md);
          transition: var(--transition-smooth);
        }

        .leaderboard-item:hover {
          background: rgba(255, 255, 255, 0.03);
          border-color: rgba(255, 255, 255, 0.08);
          transform: translateX(2px);
        }

        .facility-identity {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rank-num {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-muted);
        }

        .facility-identity h4 {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .facility-status-pill {
          font-size: 0.65rem;
          color: var(--text-muted);
          background: rgba(255, 255, 255, 0.05);
          padding: 1px 6px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 4px;
        }

        .facility-metrics {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .intensity-val {
          font-size: 0.85rem;
          font-weight: 600;
          font-family: monospace;
          color: var(--text-primary);
        }

        /* Targets list */
        .targets-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .target-progress-item {
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }

        .target-progress-item:last-child {
          border-bottom: none;
        }

        .target-progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .target-progress-header h4 {
          font-size: 0.88rem;
          font-weight: 600;
        }

        .deadline-badge {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--accent-emerald);
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.15);
          padding: 2px 8px;
          border-radius: 4px;
        }

        .target-desc {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-bottom: 8px;
        }

        .progress-bar-container {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 3px;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .progress-bar-fill {
          height: 100%;
          background: var(--accent-emerald);
          border-radius: 3px;
        }

        .progress-details {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
        }

        .progress-details .pct {
          color: var(--text-secondary);
          font-weight: 600;
        }

        .progress-details .gap {
          color: var(--text-muted);
        }

        /* Insight Box */
        .insight-box {
          display: flex;
          gap: 12px;
          padding: 14px;
          background: rgba(16, 185, 129, 0.03);
          border: 1px solid rgba(16, 185, 129, 0.1);
          border-radius: var(--border-radius-md);
          align-items: flex-start;
          margin-top: 6px;
        }

        .insight-box svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .insight-box h5 {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--accent-emerald);
          margin-bottom: 2px;
        }

        .insight-box p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        @media (max-width: 1024px) {
          .bento-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
