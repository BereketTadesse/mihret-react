import { createContext, useContext } from 'react';
import type { AdminUser } from '../../content/types';

export interface AuthState {
  user: AdminUser | null;
  checking: boolean;
  /** Super admins can delete content and manage admins. The server enforces this too. */
  isSuperAdmin: boolean;
  login(email: string, password: string): Promise<void>;
  logout(): void;
  /** After a password change (new token) or a profile edit (new user details). */
  updateSession(update: { token?: string; user?: AdminUser }): void;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
