/* ── Content model ──────────────────────────────────────────────────
   Shared by the public site and the admin panel. These are the shapes
   the NestJS API must return (see docs/admin-api-contract.md).
──────────────────────────────────────────────────────────────────── */

export interface Entity {
  id: string;
  order: number;
}

export interface CategoryRecord extends Entity {
  label: string;
  icon: string;
  accent: string;
  tagline: string;
  serviceImage: string;
  serviceDescription: string;
}

export interface ProjectRecord extends Entity {
  categoryId: string;
  slug: string;
  title: string;
  type: string;
  client: string;
  crew: string;
  description: string;
  fullDescription: string;
  images: string[];
  featured: boolean;
  published: boolean;
  year: string;
  location: string;
}

export interface ServiceRecord extends Entity {
  icon: string;
  title: string;
  body: string;
  img: string;
}

export interface TeamMemberRecord extends Entity {
  name: string;
  role: string;
  focus: string;
  experience: string;
  highlights: string;
  photo: string;
  accent: string;
}

export interface ClientRecord extends Entity {
  name: string;
  logo: string;
}

export interface MessageRecord extends Entity {
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface HomeHighlight {
  icon: string;
  title: string;
  body: string;
}

export interface HomeContent {
  heroImage: string;
  heroText: string;
  aboutParagraphs: string[];
  established: string;
  location: string;
  showreelYoutubeId: string;
  showreelImage: string;
  highlights: HomeHighlight[];
  btsImages: string[];
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  /** No longer used: contact messages go to the admin inbox. Kept because the backend still expects it. */
  formRecipientEmail: string;
  footerTagline: string;
  social: {
    youtube: string;
    tiktok: string;
    facebook: string;
    instagram: string;
    telegram: string;
  };
}

/* ── API surface ──────────────────────────────────────────────────── */

export type NewEntity<T extends Entity> = Omit<T, 'id' | 'order'> & { id?: string };

export interface CollectionApi<T extends Entity> {
  list(): Promise<T[]>;
  get(id: string): Promise<T>;
  create(data: NewEntity<T>): Promise<T>;
  update(id: string, patch: Partial<Omit<T, 'id'>>): Promise<T>;
  remove(id: string): Promise<void>;
  reorder(ids: string[]): Promise<void>;
}

export interface SingletonApi<T> {
  get(): Promise<T>;
  update(data: T): Promise<T>;
}

export type AdminRole = 'super_admin' | 'admin';

/** The logged-in admin. Super admins can delete content and manage admins. */
export interface AdminUser {
  email: string;
  name: string;
  role: AdminRole;
}

/** An entry in the super admin's admins list. */
export interface AdminAccount extends AdminUser {
  id: string;
  createdAt: string;
}

export interface NewAdmin {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
}

/** The logged-in admin's own account (Settings page). */
export interface AccountApi {
  /** Changing the email needs currentPassword. */
  update(data: { name?: string; email?: string; currentPassword?: string }): Promise<AdminUser>;
  /** Returns a new token: every older session, this one included, is logged out. */
  changePassword(currentPassword: string, newPassword: string): Promise<string>;
}

/** Super admin only. */
export interface AdminsApi {
  list(): Promise<AdminAccount[]>;
  create(data: NewAdmin): Promise<AdminAccount>;
  update(id: string, data: Partial<Pick<AdminAccount, 'name' | 'email' | 'role'>>): Promise<AdminAccount>;
  resetPassword(id: string, newPassword: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface ContentApi {
  mode: 'mock' | 'http';
  categories: CollectionApi<CategoryRecord>;
  projects: CollectionApi<ProjectRecord>;
  services: CollectionApi<ServiceRecord>;
  team: CollectionApi<TeamMemberRecord>;
  clients: CollectionApi<ClientRecord>;
  messages: CollectionApi<MessageRecord>;
  home: SingletonApi<HomeContent>;
  site: SingletonApi<SiteSettings>;
  uploadFile(file: File): Promise<string>;
  login(email: string, password: string): Promise<{ token: string; user: AdminUser }>;
  me(token: string): Promise<AdminUser>;
  account: AccountApi;
  admins: AdminsApi;
}

export type CollectionName = 'categories' | 'projects' | 'services' | 'team' | 'clients' | 'messages';
