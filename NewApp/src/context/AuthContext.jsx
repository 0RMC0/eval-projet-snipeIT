import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const defaultPin = import.meta.env.VITE_BACKOFFICE_PIN || '12345';

  useEffect(() => {
    const isAuth = sessionStorage.getItem('backoffice_authenticated') === 'true';
    setIsAuthenticated(isAuth);
    setLoading(false);
  }, []);

  const login = (pin) => {
    if (pin === defaultPin) {
      sessionStorage.setItem('backoffice_authenticated', 'true');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    sessionStorage.removeItem('backoffice_authenticated');
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, loading, login, logout, defaultPin }}>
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
