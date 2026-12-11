import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gramconnect_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('gramconnect_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        localStorage.setItem('gramconnect_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('gramconnect_token');
        localStorage.removeItem('gramconnect_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, []);

  const setSession = (token, userData) => {
    localStorage.setItem('gramconnect_token', token);
    localStorage.setItem('gramconnect_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    setSession(data.token, data.user);
    return data.user;
  };

  const demoLogin = async (role = 'citizen') => {
    const { data } = await api.post('/auth/demo-login', { role });
    setSession(data.token, data.user);
    return data.user;
  };

  const sendOtp = async (mobile, purpose = 'login') => {
    const { data } = await api.post('/auth/send-otp', { mobile, purpose });
    return data;
  };

  const verifyOtpLogin = async (mobile, otp) => {
    const { data } = await api.post('/auth/verify-otp-login', { mobile, otp });
    setSession(data.token, data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    setUser(data.user);
    localStorage.setItem('gramconnect_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('gramconnect_token');
    localStorage.removeItem('gramconnect_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isStaff: user?.role === 'staff',
        isStaffOrAdmin: ['admin', 'staff'].includes(user?.role),
        login,
        register,
        demoLogin,
        sendOtp,
        verifyOtpLogin,
        updateProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
