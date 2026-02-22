import React, { createContext, useContext, useState, useEffect } from 'react';
import keycloakService from '../services/keycloakService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initError, setInitError] = useState(null);

  useEffect(() => {
    const initKeycloak = async () => {
      try {
        const authenticated = await keycloakService.init();

        if (authenticated) {
          const userInfo = keycloakService.getUserInfo();
          setUser(userInfo);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Keycloak initialization error:', error);
        setInitError(error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initKeycloak();
  }, []);

  const login = () => {
    keycloakService.login();
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setLoading(false);

    keycloakService.logout();
  };

  const refreshUser = async () => {
    if (keycloakService.isAuthenticated()) {
      const userInfo = await keycloakService.loadUserProfile();
      setUser(userInfo);
      setIsAuthenticated(true);
    } else {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    initError,
    login,
    logout,
    refreshUser,
    keycloak: keycloakService.keycloak,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
