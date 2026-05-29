import React, { useState } from 'react';

const SourcesPage = () => {
  const [activeTab, setActiveTab] = useState('electricity');
  
  // Interactive trial calculator state
  const [calcInput, setCalcInput] = useState(1000);
  const [calcType, setCalcType] = useState('electricity');

  const emissionFactors = {
    electricity: {
      sourceName: 'IEA / EPA eGRID (2026 Edition)',
      factor: 0.00035,
      unit: 'tCO2e per kWh',
      formula: 'Emissions = Electricity (kWh) × Grid Carbon Intensity Factor (0.00035 tCO2e/kWh)',
      desc: 'Applied to Scope 2 purchased electricity. Calculated using regional grid average emission intensities, incorporating local renewable offsets.'
    },
    gas: {
      sourceName: 'EPA Climate Leaders (2026 Ingestion)',
      factor: 0.00202,
      unit: 'tCO2e per m³',
      formula: 'Emissions = Gas Volume (m³) × Combustion Factor (0.00202 tCO2e/m³)',
      desc: 'Applied to Scope 1 stationary heating combustion. Incorporates standard natural gas densities and oxidation fractions under atmospheric assumptions.'
    },
    diesel: {
      sourceName: 'UK DEFRA Greenhouse Gas Conversion (2026)',
      factor: 0.00268,
      unit: 'tCO2e per Liter',
      formula: 'Emissions = Diesel Volume (Liters) × Fuel Density Carbon Conversion (0.00268 tCO2e/L)',
      desc: 'Applied to Scope 1 fleet fuel usage. Incorporates direct CO2, CH4, and N2O emissions values associated with light-duty utility vehicle engines.'
    },
    logistics: {
      sourceName: 'GHG Protocol Value Chain Standard / DEFRA Scope 3',
      factor: 0.00018,
      unit: 'tCO2e per km',
      formula: 'Emissions = Activity Volume (km / passenger-km) × Logistics Factor (0.00018 tCO2e/km)',
      desc: 'Applied to Scope 3 logistics, freight travel, and corporate flights. Includes average freight load factors and short-to-medium-haul commercial flight coefficients.'
    }
  };

  const getCalculatedOutput = () => {
    const factor = emissionFactors[calcType].factor;
    return (calcInput * factor).toFixed(3);
  };

  return (
    <div className="sources-page-wrapper">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Emission Sources & Calculations</h1>
          <p className="subtitle">Trace emission conversion equations, regulatory agency databases, and active emission factor constants</p>
        </div>
      </header>

      <div className="sources-grid">
        {/* Active Emission Constants & Documentation */}
        <div className="documentation-section">
          <div className="glass-card docs-card">
            <div className="tabs-header">
              <button
                className={`tab-btn ${activeTab === 'electricity' ? 'active' : ''}`}
                onClick={() => setActiveTab('electricity')}
              >
                Scope 2: Grid Electricity
              </button>
              <button
                className={`tab-btn ${activeTab === 'gas' ? 'active' : ''}`}
                onClick={() => setActiveTab('gas')}
              >
                Scope 1: Natural Gas
              </button>
              <button
                className={`tab-btn ${activeTab === 'diesel' ? 'active' : ''}`}
                onClick={() => setActiveTab('diesel')}
              >
                Scope 1: Diesel Fleet
              </button>
              <button
                className={`tab-btn ${activeTab === 'logistics' ? 'active' : ''}`}
                onClick={() => setActiveTab('logistics')}
              >
                Scope 3: Logistics & Travel
              </button>
            </div>

            <div className="tab-details animate-pop">
              <div className="details-header">
                <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Emission Database</h2>
                <span className="source-database-badge">
                  {emissionFactors[activeTab].sourceName}
                </span>
              </div>

              <div className="formula-container">
                <span className="formula-label">Active Formula Applied</span>
                <code className="formula-code">{emissionFactors[activeTab].formula}</code>
              </div>

              <div className="details-text">
                <h3>Overview & Technical Assumptions</h3>
                <p>{emissionFactors[activeTab].desc}</p>
                <div className="factor-constant-card">
                  <div className="constant-label">Constant Emission Factor</div>
                  <div className="constant-value">
                    {emissionFactors[activeTab].factor} <span className="unit">{emissionFactors[activeTab].unit}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Sandbox Trial Calculator */}
        <div className="calculator-section">
          <div className="glass-card calc-card">
            <h3>Trial ESG Calculator Sandbox</h3>
            <p className="subtitle">Verify and test conversion factors with a quick calculator</p>

            <div className="calc-form">
              <div className="form-group">
                <label className="form-label">Activity Category</label>
                <select
                  className="form-control"
                  value={calcType}
                  onChange={(e) => setCalcType(e.target.value)}
                >
                  <option value="electricity">Scope 2: Purchased Electricity (kWh)</option>
                  <option value="gas">Scope 1: Natural Gas (m³)</option>
                  <option value="diesel">Scope 1: Diesel Fuel (Liters)</option>
                  <option value="logistics">Scope 3: Business Travel / Logistics (km)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Activity Quantity</label>
                <input
                  type="number"
                  className="form-control font-mono"
                  value={calcInput}
                  onChange={(e) => setCalcInput(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="calc-arrow">↓</div>

              <div className="calc-result-box">
                <span className="result-label">Calculated Carbon Footprint</span>
                <div className="result-value">
                  {getCalculatedOutput()} <span className="unit">tCO2e</span>
                </div>
                <div className="result-meta">
                  Using {emissionFactors[calcType].factor} factor constant
                </div>
              </div>
            </div>
          </div>

          {/* Standards Compliance Notice Card */}
          <div className="glass-card compliance-card">
            <h3>Standards Compliance Verification</h3>
            <p className="notice-text">
              All factor databases utilized by Breathe ESG are synchronized monthly with global carbon ledger networks, maintaining strict adherence to standard GRI 305, SASB Infrastructure, TCFD, and GHG Protocol standards.
            </p>
            <div className="compliance-logos">
              <span>GHG Protocol</span>
              <span>GRI Compliant</span>
              <span>SASB Mapped</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .sources-page-wrapper {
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

        .sources-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 24px;
        }

        /* Documentation & Tab Layout styling */
        .docs-card {
          padding: 0;
          overflow: hidden;
        }

        .tabs-header {
          display: flex;
          background: rgba(0, 0, 0, 0.02);
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          overflow-x: auto;
        }

        .tabs-header .tab-btn {
          flex: 1;
          min-width: 140px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 18px 12px;
          cursor: pointer;
          transition: var(--transition-smooth);
          border-bottom: 2px solid transparent;
          text-align: center;
          white-space: nowrap;
        }

        .tabs-header .tab-btn:hover {
          color: var(--text-primary);
          background: rgba(0, 0, 0, 0.02);
        }

        .tabs-header .tab-btn.active {
          color: #000000;
          border-bottom-color: #000000;
          background: rgba(0, 0, 0, 0.04);
        }

        .tab-details {
          padding: 32px;
        }

        .details-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .details-header h2 {
          font-size: 1.25rem;
          font-weight: 700;
        }

        .source-database-badge {
          font-size: 0.72rem;
          font-weight: 600;
          color: #000000;
          background: rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(0, 0, 0, 0.2);
          padding: 4px 10px;
          border-radius: 6px;
        }

        /* Formula visual container */
        .formula-container {
          background: rgba(0, 0, 0, 0.02);
          border: 1px solid rgba(0, 0, 0, 0.08);
          border-radius: var(--border-radius-md);
          padding: 16px 20px;
          margin-bottom: 24px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .formula-label {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--text-muted);
          letter-spacing: 0.04em;
        }

        .formula-code {
          font-family: monospace;
          color: var(--text-primary);
          font-size: 0.88rem;
          line-height: 1.4;
          word-break: break-all;
        }

        .details-text h3 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }

        .details-text p {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 24px;
        }

        .factor-constant-card {
          background: rgba(0, 0, 0, 0.02);
          border: 1px solid rgba(0, 0, 0, 0.1);
          border-radius: var(--border-radius-md);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .constant-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .constant-value {
          font-size: 1.6rem;
          font-weight: 800;
          color: #000000;
          font-family: monospace;
        }

        .constant-value .unit {
          font-size: 0.88rem;
          color: var(--text-secondary);
          font-weight: 500;
          font-family: var(--font-inter);
          margin-left: 6px;
        }

        /* Sandbox trial calculator styling */
        .calculator-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .calc-card h3, .compliance-card h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .calc-card .subtitle {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-bottom: 20px;
        }

        .calc-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .calc-arrow {
          font-size: 1.5rem;
          color: var(--text-muted);
          text-align: center;
          line-height: 1;
        }

        .calc-result-box {
          background: rgba(0, 0, 0, 0.02);
          border: 1px solid rgba(0, 0, 0, 0.08);
          border-radius: var(--border-radius-md);
          padding: 20px;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .result-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .result-value {
          font-size: 1.8rem;
          font-weight: 800;
          color: #000;
          font-family: monospace;
        }

        .result-value .unit {
          font-size: 0.95rem;
          color: #000000;
          font-weight: 600;
          font-family: var(--font-inter);
          margin-left: 4px;
        }

        .result-meta {
          font-size: 0.72rem;
          color: var(--text-muted);
          margin-top: 4px;
        }

        /* Standards verification card styling */
        .compliance-card {
          padding: 24px;
        }

        .notice-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-top: 8px;
          margin-bottom: 20px;
        }

        .compliance-logos {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .compliance-logos span {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          background: rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(0, 0, 0, 0.08);
          padding: 4px 10px;
          border-radius: 4px;
          color: var(--text-secondary);
        }

        @media (max-width: 1024px) {
          .sources-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default SourcesPage;
