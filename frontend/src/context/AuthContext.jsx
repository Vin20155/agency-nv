import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('orbiq_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('orbiq_auth_token'));
  const [loading, setLoading] = useState(Boolean(token));

  const fetchUser = useCallback(async () => {
    const activeToken = localStorage.getItem('orbiq_auth_token');
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/user');
      const currentUser = data.user || data;
      setUser(currentUser);
      localStorage.setItem('orbiq_user', JSON.stringify(currentUser));
    } catch {
      localStorage.removeItem('orbiq_auth_token');
      localStorage.removeItem('orbiq_user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password });
    localStorage.setItem('orbiq_auth_token', data.token);
    localStorage.setItem('orbiq_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Clear local session regardless of network failure
    } finally {
      localStorage.removeItem('orbiq_auth_token');
      localStorage.removeItem('orbiq_user');
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        login,
        logout,
        refreshUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
