import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { loginUser, registerUser, quickDemoLogin, getMe } from '../services/api';
import { ethers } from 'ethers';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  connectedWallet: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  demoLogin: (role: Role) => Promise<void>;
  logout: () => void;
  connectWallet: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('certichain_token'));
  const [loading, setLoading] = useState(true);
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('certichain_token');
      if (storedToken) {
        try {
          const res = await getMe();
          if (res.success && res.user) {
            setUser(res.user);
          }
        } catch (e) {
          localStorage.removeItem('certichain_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await loginUser(email, pass);
    if (res.success) {
      localStorage.setItem('certichain_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Login failed');
    }
  };

  const register = async (data: any) => {
    const res = await registerUser(data);
    if (res.success) {
      localStorage.setItem('certichain_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Registration failed');
    }
  };

  const demoLogin = async (role: Role) => {
    const res = await quickDemoLogin(role);
    if (res.success) {
      localStorage.setItem('certichain_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Demo login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('certichain_token');
    setToken(null);
    setUser(null);
  };

  const connectWallet = async () => {
    if (typeof (window as any).ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const accounts = await provider.send('eth_requestAccounts', []);
        if (accounts.length > 0) {
          setConnectedWallet(accounts[0]);
        }
      } catch (err: any) {
        console.warn('MetaMask connection rejected:', err.message);
      }
    } else {
      // Simulated wallet connection if MetaMask extension is not present in browser
      const mockWallet = '0x71C...b829';
      setConnectedWallet(mockWallet);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        connectedWallet,
        login,
        register,
        demoLogin,
        logout,
        connectWallet,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
