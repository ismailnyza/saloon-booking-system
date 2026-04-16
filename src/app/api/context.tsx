import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from './client';
import { User } from '../types';
import { mapBackendUserToFrontend } from './mappers';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on mount
    const checkAuth = async () => {
      try {
        const backendUser = await api.getMe();
        setUser(mapBackendUserToFrontend(backendUser));
      } catch {
        // Not logged in or token expired
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (phone: string) => {
    setIsLoading(true);
    try {
      const result = await api.loginPhone(phone);
      if (result.token) {
        const backendUser = await api.getMe();
        setUser(mapBackendUserToFrontend(backendUser));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.clearToken();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const backendUser = await api.getMe();
      setUser(mapBackendUserToFrontend(backendUser));
    } catch {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}