import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../../content/api';
import { contentEvents, TOKEN_STORAGE_KEY } from '../../content/utils';
import type { AdminUser } from '../../content/types';
import { AuthContext, useAuth, type AuthState } from './authContext';
import { Spinner } from '../components/ui';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;
    api
      .me(token)
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_STORAGE_KEY))
      .finally(() => setChecking(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  // The server rejected the stored token (password changed elsewhere, account removed, expired).
  useEffect(() => {
    const onExpired = () => setUser(null);
    contentEvents.addEventListener('session-expired', onExpired);
    return () => contentEvents.removeEventListener('session-expired', onExpired);
  }, []);

  const updateSession = useCallback(({ token, user: next }: { token?: string; user?: AdminUser }) => {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    if (next) setUser(next);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, checking, isSuperAdmin: user?.role === 'super_admin', login, logout, updateSession }),
    [user, checking, login, logout, updateSession],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

/** Pages only a super admin may open (the server refuses the data anyway). */
export function RequireSuperAdmin({ children }: { children: ReactNode }) {
  const { isSuperAdmin } = useAuth();
  if (!isSuperAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}
