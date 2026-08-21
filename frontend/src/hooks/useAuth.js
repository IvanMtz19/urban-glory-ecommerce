// useAuth.js — Custom hook de autenticación
import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || '/api';

export function useAuth() {
  const [user,  setUser]  = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restaurar sesión desde localStorage al montar
  useEffect(() => {
    const savedToken = localStorage.getItem('ug_token');
    const savedUser  = localStorage.getItem('ug_user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('ug_token');
        localStorage.removeItem('ug_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, tokenData) => {
    setUser(userData);
    setToken(tokenData);
    localStorage.setItem('ug_token', tokenData);
    localStorage.setItem('ug_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ug_token');
    localStorage.removeItem('ug_user');
  };

  // Cabecera Auth para fetch protegidos
  const authHeaders = token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };

  const isAdmin    = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';
  const isGuest    = !user;

  return { user, token, loading, login, logout, authHeaders, isAdmin, isCustomer, isGuest };
}
