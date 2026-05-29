import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../contexts/AuthContext';

const Layout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading-screen">
        <div className="loader"></div>
        <p>Loading Breathe ESG Platform...</p>
        <style>{`
          .app-loading-screen {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            background: #0B0F19;
            color: var(--text-primary);
            gap: 16px;
          }
          .loader {
            border: 3px solid rgba(16, 185, 129, 0.1);
            border-top: 3px solid var(--accent-emerald);
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="layout-container">
      {/* Dynamic blurred background shapes */}
      <div className="glass-glow-bg">
        <div className="glow-circle glow-1"></div>
        <div className="glow-circle glow-2"></div>
      </div>

      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>

      <style>{`
        .layout-container {
          display: flex;
          min-height: 100vh;
          background-color: var(--bg-primary);
          position: relative;
        }

        .main-content {
          flex: 1;
          padding: 40px;
          overflow-y: auto;
          height: 100vh;
        }

        @media (max-width: 768px) {
          .layout-container {
            flex-direction: column;
          }
          .main-content {
            padding: 20px;
            height: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default Layout;
