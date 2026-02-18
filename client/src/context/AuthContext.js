import React, { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER_TYPE: 'user_type',
  USER_ID: 'user_id',
  USER: 'user',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.TOKEN));
  const [userType, setUserType] = useState(() => localStorage.getItem(STORAGE_KEYS.USER_TYPE));
  const [userId, setUserId] = useState(() => localStorage.getItem(STORAGE_KEYS.USER_ID));
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const isAuthenticated = Boolean(token);
  const isAdmin = userType === 'admin';

  useEffect(() => {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
    }
  }, [token]);

  useEffect(() => {
    if (userType) {
      localStorage.setItem(STORAGE_KEYS.USER_TYPE, userType);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER_TYPE);
    }
  }, [userType]);

  useEffect(() => {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER_ID);
    }
  }, [userId]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [user]);

  const login = (newToken, newUserType, newUserId = null, newUser = null) => {
    setToken(newToken);
    setUserType(newUserType ?? null);
    setUserId(newUserId ?? null);
    setUser(newUser ?? null);
  };

  const logout = () => {
    setToken(null);
    setUserType(null);
    setUserId(null);
    setUser(null);
  };

  const value = {
    token,
    userType,
    userId,
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
