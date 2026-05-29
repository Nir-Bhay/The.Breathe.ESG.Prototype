import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

const ScopeChart = ({ timeData, distributionData }) => {
  const [activeTab, setActiveTab] = useState('timeline');

  // Custom tooltips with sleek glass styles matching the dashboard
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{
          background: '#FFFFFF',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          backdropFilter: 'blur(10px)'
        }}>
          <p className="label" style={{ fontWeight: '600', marginBottom: '8px', fontSize: '0.85rem' }}>{label}</p>
          {payload.map((entry, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', margin: '4px 0' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: entry.color || entry.payload.fill
              }}></span>
              <span style={{ color: 'var(--text-secondary)' }}>{entry.name}:</span>
              <span style={{ fontWeight: '600', color: '#000' }}>
                {Number(entry.value).toLocaleString()} tCO2e
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card chart-card">
      <div className="chart-header">
        <div>
          <h3>Carbon Emissions Analysis</h3>
          <p className="subtitle">Scope 1, 2, and 3 footprint breakdowns</p>
        </div>
        <div className="tabs-container">
          <button
            className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
            onClick={() => setActiveTab('timeline')}
          >
            Emissions Trend
          </button>
          <button
            className={`tab-btn ${activeTab === 'distribution' ? 'active' : ''}`}
            onClick={() => setActiveTab('distribution')}
          >
            Scope Share
          </button>
        </div>
      </div>

      <div className="chart-body">
        {activeTab === 'timeline' ? (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <AreaChart data={timeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScope1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--scope-1)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--scope-1)" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorScope2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--scope-2)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--scope-2)" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorScope3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--scope-3)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--scope-3)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis
                  dataKey="month"
                  stroke="var(--text-muted)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}
                />
                <Area
                  type="monotone"
                  name="Scope 1 (Direct)"
                  dataKey="scope1"
                  stroke="var(--scope-1)"
                  fillOpacity={1}
                  fill="url(#colorScope1)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  name="Scope 2 (Indirect - Purchased Energy)"
                  dataKey="scope2"
                  stroke="var(--scope-2)"
                  fillOpacity={1}
                  fill="url(#colorScope2)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  name="Scope 3 (Value Chain)"
                  dataKey="scope3"
                  stroke="var(--scope-3)"
                  fillOpacity={1}
                  fill="url(#colorScope3)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="pie-chart-container">
            <div className="pie-wrapper" style={{ width: '50%', height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="pie-legend">
              {distributionData.map((item, index) => (
                <div key={index} className="pie-legend-item">
                  <div className="legend-color-label">
                    <span className="dot" style={{ backgroundColor: item.color }}></span>
                    <div className="legend-texts">
                      <span className="name">{item.name}</span>
                      <span className="desc">{item.desc}</span>
                    </div>
                  </div>
                  <div className="legend-values">
                    <span className="val">{item.value.toLocaleString()} tCO2e</span>
                    <span className="pct">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .chart-card {
          margin-bottom: 24px;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .chart-header h3 {
          font-size: 1.15rem;
          margin-bottom: 4px;
        }

        .chart-header .subtitle {
          color: var(--text-secondary);
          font-size: 0.82rem;
        }

        .tabs-container {
          background: rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(0, 0, 0, 0.08);
          padding: 3px;
          border-radius: var(--border-radius-md);
          display: flex;
          gap: 4px;
        }

        .tab-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 0.8rem;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 6px;
          cursor: pointer;
          transition: var(--transition-smooth);
        }

        .tab-btn:hover {
          color: var(--text-primary);
        }

        .tab-btn.active {
          background: #000000;
          color: #FFFFFF;
        }

        .pie-chart-container {
          display: flex;
          align-items: center;
          justify-content: space-around;
          flex-wrap: wrap;
        }

        .pie-legend {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 45%;
          min-width: 280px;
        }

        .pie-legend-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        }

        .legend-color-label {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .legend-color-label .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .legend-texts {
          display: flex;
          flex-direction: column;
        }

        .legend-texts .name {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .legend-texts .desc {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .legend-values {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .legend-values .val {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .legend-values .pct {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-emerald);
        }

        @media (max-width: 768px) {
          .pie-chart-container {
            flex-direction: column;
          }
          .pie-wrapper {
            width: 100% !important;
          }
          .pie-legend {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default ScopeChart;
