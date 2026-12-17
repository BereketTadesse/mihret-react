/* ── HTTP API ────────────────────────────────────────────────────────
   Talks to the NestJS backend at VITE_API_URL. Endpoints are listed in
   docs/admin-api-contract.md.
──────────────────────────────────────────────────────────────────── */
import { ApiError, notifyContentChanged, notifySessionExpired, TOKEN_STORAGE_KEY } from '../utils';
import type { AdminUser, CollectionApi, CollectionName, ContentApi, Entity, SingletonApi } from '../types';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

async function request<T>(method: string, path: string, body?: unknown, token?: string | null): Promise<T> {
  const auth = token ?? localStorage.getItem(TOKEN_STORAGE_KEY);
  const isForm = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection.');
  }
  if (res.status === 401 && auth && token === undefined) {
    // A stored token the server no longer accepts: log out everywhere in the app.
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    notifySessionExpired();
  }
  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    try {
      const err = await res.json();
      message = Array.isArray(err.message) ? err.message.join(', ') : err.message ?? message;
    } catch {
      /* not JSON */
    }
    throw new ApiError(message, res.status);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

async function write<T>(method: string, path: string, body?: unknown) {
  const result = await request<T>(method, path, body);
  notifyContentChanged();
  return result;
}

function collection<T extends Entity>(name: CollectionName): CollectionApi<T> {
  const base = `/${name}`;
  return {
    list: () => request<T[]>('GET', base),
    get: (id) => request<T>('GET', `${base}/${encodeURIComponent(id)}`),
    create: (data) => write<T>('POST', base, data),
    update: (id, patch) => write<T>('PATCH', `${base}/${encodeURIComponent(id)}`, patch),
    remove: (id) => write<void>('DELETE', `${base}/${encodeURIComponent(id)}`),
    reorder: (ids) => write<void>('PUT', `${base}/order`, { ids }),
  };
}

function singleton<T>(path: string): SingletonApi<T> {
  return {
    get: () => request<T>('GET', path),
    update: (data) => write<T>('PUT', path, data),
  };
}

export const httpApi: ContentApi = {
  mode: 'http',
  categories: collection('categories'),
  projects: collection('projects'),
  services: collection('services'),
  team: collection('team'),
  clients: collection('clients'),
  messages: collection('messages'),
  home: singleton('/content/home'),
  site: singleton('/content/site'),
  async uploadFile(file) {
    const form = new FormData();
    form.append('file', file);
    const { url } = await request<{ url: string }>('POST', '/uploads', form);
    return url;
  },
  async login(email, password) {
    const res = await request<{ accessToken: string; user: AdminUser }>(
      'POST',
      '/auth/login',
      { email, password },
      null,
    );
    return { token: res.accessToken, user: res.user };
  },
  me: (token) => request('GET', '/auth/me', undefined, token),
  account: {
    update: (data) => request('PATCH', '/settings/account', data),
    async changePassword(currentPassword, newPassword) {
      const { accessToken } = await request<{ accessToken: string }>('PUT', '/settings/password', { currentPassword, newPassword });
      return accessToken;
    },
  },
  admins: {
    list: () => request('GET', '/admins'),
    create: (data) => request('POST', '/admins', data),
    update: (id, data) => request('PATCH', `/admins/${encodeURIComponent(id)}`, data),
    resetPassword: (id, newPassword) => request('PUT', `/admins/${encodeURIComponent(id)}/password`, { newPassword }),
    remove: (id) => request('DELETE', `/admins/${encodeURIComponent(id)}`),
  },
};
