// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,      setUser]      = useState(null);
  const [isLoading, setIsLoading] = useState(true); // checking stored token

  // ── On app start: check if token exists ───────
  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('@access_token');
        if (token) {
          const { data } = await api.get('/user/me');
          setUser(data);
        }
      } catch {
        // token invalid or expired — clear it
        await AsyncStorage.multiRemove(['@access_token', '@refresh_token']);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // ── REGISTER ──────────────────────────────────
  const register = useCallback(async (email, password, displayName) => {
    const { data } = await api.post('/auth/register', { email, password, displayName });
    await AsyncStorage.setItem('@access_token',  data.accessToken);
    await AsyncStorage.setItem('@refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user;
  }, []);

  // ── LOGIN ─────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    await AsyncStorage.setItem('@access_token',  data.accessToken);
    await AsyncStorage.setItem('@refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user;
  }, []);

  // ── LOGOUT ────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('@refresh_token');
      await api.post('/auth/logout', { refreshToken });
    } catch {}
    await AsyncStorage.multiRemove(['@access_token', '@refresh_token']);
    setUser(null);
  }, []);

  // ── UPDATE settings locally after PATCH ───────
  const updateUser = useCallback((updated) => {
    setUser(prev => ({ ...prev, ...updated }));
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};