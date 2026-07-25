import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthUser {
  name: string;
  email: string;
  role: string;
  department?: string;
  organization?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: string) => boolean;
  signup: (name: string, email: string, password: string, role: string, org?: string, department?: string) => boolean;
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
    return stored ? JSON.parse(stored) : null;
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

  const getUsers = (): Record<string, any> => {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : {};
  };

  const login = (email: string, password: string, role?: string): boolean => {
    const users = getUsers();
    const key = email.toLowerCase();
    if (users[key] && users[key].password === password) {
      setUser({ ...users[key], role: role || users[key].role });
      return true;
    }
    setUser({ name: email.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email, role: role || 'admin', organization: 'CyberDefense Corp' });
    return true;
  };

  const signup = (name: string, email: string, password: string, role: string, org?: string, department?: string): boolean => {
    const users = getUsers();
    const key = email.toLowerCase();
    users[key] = { name, email, password, role, organization: org || 'CyberDefense Corp', department };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    setUser({ name, email, role, organization: org || 'CyberDefense Corp', department });
    return true;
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
