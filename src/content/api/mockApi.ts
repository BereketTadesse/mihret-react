/* ── Mock API ────────────────────────────────────────────────────────
   Stands in for the NestJS backend until it exists. Data lives in this
   browser's IndexedDB, seeded from the current site content, so edits
   are only visible in the browser that made them.
──────────────────────────────────────────────────────────────────── */
import { buildSeed, type SeedData } from '../seed';
import { ApiError, byOrder, fileToDataUrl, notifyContentChanged } from '../utils';
import type { AdminUser, CollectionApi, CollectionName, ContentApi, Entity, NewEntity, SingletonApi } from '../types';

const DB_NAME = 'mihret-content-mock';
const STORE = 'kv';
const DATA_KEY = 'data-v1';

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@mihret.com';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'mihret-admin';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idb<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = run(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
  });
}

let cache: Promise<SeedData> | null = null;

function load(): Promise<SeedData> {
  if (!cache) {
    cache = idb<SeedData | undefined>('readonly', (s) => s.get(DATA_KEY))
      .then(async (stored) => {
        if (stored) return stored;
        const seed = buildSeed();
        await idb('readwrite', (s) => s.put(seed, DATA_KEY));
        return seed;
      })
      .catch(() => buildSeed()); // private mode / no IndexedDB: in-memory only
  }
  return cache;
}

async function save(data: SeedData) {
  try {
    await idb('readwrite', (s) => s.put(data, DATA_KEY));
  } catch {
    throw new ApiError('Could not save. Browser storage may be full; try smaller images.');
  }
  notifyContentChanged();
}

const clone = <T>(v: T): T => structuredClone(v);

function collection<T extends Entity>(name: CollectionName): CollectionApi<T> {
  const rows = async () => (await load())[name] as unknown as T[];
  const find = async (id: string) => {
    const row = (await rows()).find((r) => r.id === id);
    if (!row) throw new ApiError('Not found', 404);
    return row;
  };

  return {
    async list() {
      return clone([...(await rows())].sort(byOrder));
    },
    async get(id) {
      return clone(await find(id));
    },
    async create(input: NewEntity<T>) {
      const data = await load();
      const list = data[name] as unknown as T[];
      const id = input.id || crypto.randomUUID();
      if (list.some((r) => r.id === id)) throw new ApiError(`An item with id "${id}" already exists`, 409);
      const order = list.reduce((m, r) => Math.max(m, r.order), -1) + 1;
      const row = { ...clone(input), id, order } as T;
      list.push(row);
      await save(data);
      return clone(row);
    },
    async update(id, patch) {
      const data = await load();
      const row = await find(id);
      Object.assign(row, clone(patch), { id });
      await save(data);
      return clone(row);
    },
    async remove(id) {
      const data = await load();
      const list = data[name] as unknown as T[];
      const idx = list.findIndex((r) => r.id === id);
      if (idx === -1) throw new ApiError('Not found', 404);
      list.splice(idx, 1);
      if (name === 'categories') {
        data.projects = data.projects.filter((p) => p.categoryId !== id);
      }
      await save(data);
    },
    async reorder(ids) {
      const data = await load();
      const list = data[name] as unknown as T[];
      ids.forEach((id, i) => {
        const row = list.find((r) => r.id === id);
        if (row) row.order = i;
      });
      await save(data);
    },
  };
}

function singleton<K extends 'home' | 'site'>(key: K): SingletonApi<SeedData[K]> {
  return {
    async get() {
      return clone((await load())[key]);
    },
    async update(value) {
      const data = await load();
      data[key] = clone(value);
      await save(data);
      return clone(value);
    },
  };
}

const user: AdminUser = { email: ADMIN_EMAIL, name: 'Mihret Admin', role: 'super_admin' };
const needsBackend = () =>
  Promise.reject(new ApiError('This needs the live backend. Set VITE_API_URL to connect it.'));

export const mockApi: ContentApi = {
  mode: 'mock',
  categories: collection('categories'),
  projects: collection('projects'),
  services: collection('services'),
  team: collection('team'),
  clients: collection('clients'),
  messages: collection('messages'),
  home: singleton('home'),
  site: singleton('site'),
  async uploadFile(file) {
    if (!file.type.startsWith('image/')) throw new ApiError('Only image files can be uploaded');
    return fileToDataUrl(file);
  },
  async login(email, password) {
    await new Promise((r) => setTimeout(r, 400));
    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() || password !== ADMIN_PASSWORD) {
      throw new ApiError('Incorrect email or password', 401);
    }
    return { token: `mock.${btoa(ADMIN_EMAIL)}`, user };
  },
  async me(token) {
    if (token !== `mock.${btoa(ADMIN_EMAIL)}`) throw new ApiError('Session expired', 401);
    return user;
  },
  account: {
    update: needsBackend,
    changePassword: needsBackend,
  },
  admins: {
    list: async () => [{ ...user, id: 'demo', createdAt: new Date(0).toISOString() }],
    create: needsBackend,
    update: needsBackend,
    resetPassword: needsBackend,
    remove: needsBackend,
  },
};

/** Wipe the mock database back to the bundled site content. */
export async function resetMockData() {
  const seed = buildSeed();
  cache = Promise.resolve(seed);
  await save(seed);
}
