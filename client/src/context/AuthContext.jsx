import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);
const AUTH_TOKEN_KEY = 'placement_auth_token';
const LEGACY_ADMIN_TOKEN_KEY = 'placement_admin_token';

function getStoredToken() {
  return (
    localStorage.getItem(AUTH_TOKEN_KEY) ||
    localStorage.getItem(LEGACY_ADMIN_TOKEN_KEY)
  );
}

function saveToken(token) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(LEGACY_ADMIN_TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(LEGACY_ADMIN_TOKEN_KEY);
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const storedToken = getStoredToken();
      if (storedToken) {
        try {
          const res = await api.getAuthProfile();
          if (res.success && res.data) {
            setUser(res.data);
          } else {
            clearToken();
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.warn('Session expired or invalid token');
          clearToken();
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    verifySession();

    const handleExpired = () => {
      clearToken();
      setToken(null);
      setUser(null);
      api.clearCache?.();
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const login = async (loginId, password) => {
    const res = await api.login(loginId, password);
    if (res.success && res.data?.token) {
      saveToken(res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return res;
    }
    throw new Error(res.message || 'Login failed');
  };

  const logout = () => {
    api.logoutRequest().catch(() => {});
    clearToken();
    setToken(null);
    setUser(null);
  };

  const updateAdmin = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  };

  const markPasswordChanged = () => {
    setUser((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
  };

  const role = user?.role || null;
  const isAuthenticated = !!token && !!user;
  const isAdmin = isAuthenticated && role === 'admin';
  const isUser = isAuthenticated && role === 'user';

  return (
    <AuthContext.Provider
      value={{
        user,
        admin: user,
        role,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        isUser,
        mustChangePassword: Boolean(user?.mustChangePassword),
        login,
        logout,
        updateAdmin,
        markPasswordChanged,
      }}
    >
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
