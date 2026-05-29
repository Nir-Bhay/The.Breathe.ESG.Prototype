import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user session exists in localStorage
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      // For mock purposes: accepts any email/password, creates a realistic session
      // In a real application, you would make an axios call here.
      if (email === 'admin@breatheesg.com' && password === 'password123') {
        const mockUser = {
          id: 'u-99',
          name: 'Sarah Jenkins',
          email: 'admin@breatheesg.com',
          role: 'Chief Sustainability Officer',
          organization: 'Breathe Corporate ESG'
        };
        const mockToken = 'mock-jwt-token-xyz-123456';
        
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', mockToken);
        setUser(mockUser);
        setLoading(false);
        return { success: true };
      } else {
        // Fallback for demo: let other logins pass as auditors
        const mockUser = {
          id: 'u-101',
          name: email.split('@')[0].toUpperCase(),
          email: email,
          role: 'External Auditor',
          organization: 'ESG Green Audit Ltd'
        };
        const mockToken = 'mock-jwt-token-auditor-xyz';
        
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', mockToken);
        setUser(mockUser);
        setLoading(false);
        return { success: true };
      }
    } catch (err) {
      setLoading(false);
      return { success: false, error: err.message || 'Authentication failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
