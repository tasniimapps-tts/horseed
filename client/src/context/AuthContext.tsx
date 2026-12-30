import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import api, { getApiErrorMessage, unwrap } from '../api/client';

export type UserRole = 'ADMIN' | 'TEACHER' | 'PARENT_LIAISON';

type User = { id: string; email: string; fullName: string; role: UserRole };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  isAdmin: boolean;
  isStaff: boolean;
  isLiaison: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('horseed_token');
    if (!token) {
      setLoading(false);
      return;
    }
    unwrap<User>(api.get('/auth/me'))
      .then(setUser)
      .catch(() => localStorage.removeItem('horseed_token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    try {
      const result = await unwrap<{ token: string; user: User }>(
        api.post('/auth/login', { email, password }),
      );
      localStorage.setItem('horseed_token', result.token);
      setUser(result.user);
      return result.user;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  function logout() {
    localStorage.removeItem('horseed_token');
    setUser(null);
  }

  const role = user?.role;
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin: role === 'ADMIN',
        isStaff: role === 'ADMIN' || role === 'TEACHER',
        isLiaison: role === 'PARENT_LIAISON',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}