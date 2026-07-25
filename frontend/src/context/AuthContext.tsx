import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Role } from '../types';

interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  organization: string;
  department: string;
}

interface AuthUser {
  id: string;
  role: Role;
  email: string;
  name: string;
  organization: string;
  department: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: Role;
  organization: string;
  department: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  pendingEmail: string | null;
  login: (email: string, password: string, role?: Role) => boolean;
  signup: (data: RegisterData) => void;
  logout: () => void;
  clearPendingEmail: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'riskview360_users';
const CURRENT_USER_KEY = 'riskview360_current_user';
const PENDING_EMAIL_KEY = 'riskview360_pending_email';

function getStoredUsers(): RegisteredUser[] {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function storeUsers(users: RegisteredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [pendingEmail, setPendingEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PENDING_EMAIL_KEY) || null;
    } catch {
      return null;
    }
  });

  const login = useCallback((email: string, password: string, role?: Role): boolean => {
    const users = getStoredUsers();
    const found = users.find(u => u.email === email && u.password === password);

    if (found) {
      const authUser: AuthUser = {
        id: found.id,
        role: role || found.role,
        email: found.email,
        name: found.name,
        organization: found.organization,
        department: found.department,
      };
      setUser(authUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(authUser));
      return true;
    }

    if (users.length === 0) {
      const authUser: AuthUser = {
        id: crypto.randomUUID(),
        role: role || 'admin',
        email,
        name: email.split('@')[0],
        organization: 'Default Org',
        department: 'Security',
      };
      setUser(authUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(authUser));
      return true;
    }

    return false;
  }, []);

  const signup = useCallback((data: RegisterData) => {
    const users = getStoredUsers();
    const newUser: RegisteredUser = {
      id: crypto.randomUUID(),
      ...data,
    };
    users.push(newUser);
    storeUsers(users);
    setPendingEmail(data.email);
    localStorage.setItem(PENDING_EMAIL_KEY, data.email);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  }, []);

  const clearPendingEmail = useCallback(() => {
    setPendingEmail(null);
    localStorage.removeItem(PENDING_EMAIL_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      pendingEmail,
      login,
      signup,
      logout,
      clearPendingEmail,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
