import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loginUser, signupUser } from '../api/client';

interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  organization?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: string, org?: string, department?: string) => Promise<boolean>;
  logout: () => void;
  pendingEmail: string | null;
  clearPendingEmail: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'riskview360_users';
const CURRENT_USER_KEY = 'riskview360_current_user';
const PENDING_EMAIL_KEY = 'riskview360_pending_email';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (!parsed.id) {
      localStorage.removeItem(CURRENT_USER_KEY);
      return null;
    }
    return parsed;
  });
  const [pendingEmail, setPendingEmail] = useState<string | null>(
    localStorage.getItem(PENDING_EMAIL_KEY)
  );

  useEffect(() => {
    if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(CURRENT_USER_KEY);
  }, [user]);

  useEffect(() => {
    if (pendingEmail) localStorage.setItem(PENDING_EMAIL_KEY, pendingEmail);
    else localStorage.removeItem(PENDING_EMAIL_KEY);
  }, [pendingEmail]);

  const login = async (email: string, password: string, role?: string): Promise<boolean> => {
    try {
      const res = await loginUser({ email, password, role });
      if (res && res.user) {
        setUser(res.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Login failed:", err);
      return false;
    }
  };

  const signup = async (name: string, email: string, password: string, role: string, org?: string, department?: string): Promise<boolean> => {
    try {
      const res = await signupUser({ name, email, password, role, organization: org, department });
      if (res && res.user) {
        setUser(res.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Signup failed:", err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const clearPendingEmail = () => {
    setPendingEmail(null);
    localStorage.removeItem(PENDING_EMAIL_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, pendingEmail, clearPendingEmail }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
