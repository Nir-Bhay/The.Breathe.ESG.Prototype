import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    {
      path: '/',
      name: 'Dashboard',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" />
          <rect x="14" y="3" width="7" height="5" />
          <rect x="14" y="12" width="7" height="9" />
          <rect x="3" y="16" width="7" height="5" />
        </svg>
      )
    },
    {
      path: '/upload',
      name: 'Ingest Data',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      )
    },
    {
      path: '/review',
      name: 'Review Hub',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      )
    },
    {
      path: '/sources',
      name: 'Calculations',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      )
    },
    {
      path: '/audit',
      name: 'Audit Trail',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      )
    }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-icon">B</div>
        <div className="brand-name">
          Breathe <span>ESG</span>
        </div>
      </div>

      <div className="user-profile-widget">
        <div className="avatar">
          {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'U'}
        </div>
        <div className="user-info">
          <div className="user-name">{user?.name || 'Loading user...'}</div>
          <div className="user-role">{user?.role || 'ESG Specialist'}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Logout
        </button>
      </div>

      <style>{`
        .sidebar {
          width: 260px;
          background: #F5F5F7;  /* MacOS Finder light gray sidebar */
          border-right: 1px solid var(--card-border);
          backdrop-filter: blur(20px);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          padding: 24px 16px;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px 24px;
          border-bottom: 1px solid var(--card-border);
        }

        .logo-icon {
          background: #000000;
          color: #FFFFFF;
          font-weight: 800;
          font-size: 1.3rem;
          width: 38px;
          height: 38px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .brand-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.025em;
        }

        .brand-name span {
          color: var(--text-secondary);
          font-weight: 500;
        }

        .user-profile-widget {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 12px;
          margin: 20px 0;
          background: rgba(0, 0, 0, 0.02);
          border: 1px solid var(--card-border);
          border-radius: var(--border-radius-md);
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #000000;
          color: #FFFFFF;
          font-weight: 600;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(0, 0, 0, 0.2);
        }

        .user-info {
          overflow: hidden;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role {
          font-size: 0.72rem;
          color: var(--text-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.92rem;
          font-weight: 500;
          border-radius: var(--border-radius-md);
          transition: var(--transition-smooth);
          border: 1px solid transparent;
        }

        .nav-link:hover {
          color: var(--text-primary);
          background: rgba(0, 0, 0, 0.04);
          border-color: rgba(0, 0, 0, 0.05);
        }

        .nav-link.active {
          color: #FFFFFF;
          background: #000000;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition-smooth);
        }

        .nav-link:hover .nav-icon {
          transform: scale(1.02);
        }

        .nav-link.active .nav-icon {
          color: #FFFFFF;
        }

        .sidebar-footer {
          padding-top: 16px;
          border-top: 1px solid var(--card-border);
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 12px;
          background: rgba(255, 59, 48, 0.08);
          border: 1px solid rgba(255, 59, 48, 0.15);
          border-radius: var(--border-radius-md);
          color: #FF3B30;
          font-weight: 500;
          font-size: 0.9rem;
          cursor: pointer;
          transition: var(--transition-smooth);
        }

        .logout-btn:hover {
          background: rgba(255, 59, 48, 0.15);
          border-color: rgba(255, 59, 48, 0.35);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
