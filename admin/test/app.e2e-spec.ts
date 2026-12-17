/* End-to-end: the whole app over HTTP, one describe per admin module.
   Runs against an in-memory database (see setup-env.ts). Tests in this file
   build on each other (e.g. projects need the category created earlier). */
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { rmSync } from 'fs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

let app: INestApplication;
let http: ReturnType<typeof request>;
let superToken: string;
let adminToken: string;
let adminId: string;

const asSuper = () => ({ Authorization: `Bearer ${superToken}` });
const asAdmin = () => ({ Authorization: `Bearer ${adminToken}` });
const login = async (email: string, password: string) =>
  (await http.post('/auth/login').send({ email, password }).expect(200)).body.accessToken as string;

const category = {
  id: 'events',
  label: 'Events',
  icon: 'event',
  accent: 'from-amber-600 to-orange-700',
  tagline: 'Moments',
  serviceImage: '/events.png',
  serviceDescription: 'We cover events',
};
const project = (over: object = {}) => ({
  categoryId: 'events',
  slug: 'wedding',
  title: 'Wedding',
  type: 'Event',
  client: 'A client',
  crew: '',
  description: 'Short',
  fullDescription: 'Long',
  images: ['/events/1.png'],
  featured: false,
  published: true,
  year: '2026',
  location: 'Addis Ababa',
  ...over,
});

beforeAll(async () => {
  const nest = await NestFactory.create<NestExpressApplication>(AppModule, { logger: false });
  app = configureApp(nest);
  await app.init();
  http = request(app.getHttpServer());

  superToken = await login('boss@test.com', 'boss-password'); // created on startup
  const sara = await http
    .post('/admins')
    .set(asSuper())
    .send({ name: 'Sara', email: 'sara@test.com', password: 'sara-password' })
    .expect(201);
  adminId = sara.body.id;
  adminToken = await login('sara@test.com', 'sara-password');
});

afterAll(async () => {
  await app.close();
  rmSync(process.env.UPLOAD_DIR!, { recursive: true, force: true });
});

describe('Auth', () => {
  it('logs in and returns the user with their role', async () => {
    const res = await http.post('/auth/login').send({ email: 'BOSS@test.com', password: 'boss-password' }).expect(200);
    expect(res.body.user).toEqual({ email: 'boss@test.com', name: 'Boss', role: 'super_admin' });
  });

  it('sends security headers and hides the framework', async () => {
    const res = await http.get('/categories').expect(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('rejects an unknown email with the same 401 as a wrong password', async () => {
    const res = await http.post('/auth/login').send({ email: 'nobody@test.com', password: 'nope' }).expect(401);
    expect(res.body.message).toBe('Wrong email or password');
  });

  it('rejects a wrong password with 401', () =>
    http.post('/auth/login').send({ email: 'boss@test.com', password: 'nope' }).expect(401));

  it('returns validation messages for a bad body', async () => {
    const res = await http.post('/auth/login').send({ email: 'x' }).expect(400);
    expect(res.body.message).toEqual(['Enter a valid email address', 'Enter your password']);
  });

  it('GET /auth/me needs a token', async () => {
    await http.get('/auth/me').expect(401);
    expect((await http.get('/auth/me').set(asAdmin()).expect(200)).body.role).toBe('admin');
  });
});

describe('Categories', () => {
  it('visitors can read, only admins can create', async () => {
    await http.post('/categories').send(category).expect(401);
    await http.post('/categories').set(asAdmin()).send(category).expect(201);
    expect((await http.get('/categories').expect(200)).body).toHaveLength(1);
    expect((await http.get('/categories/events').expect(200)).body.label).toBe('Events');
  });

  it('refuses a duplicate id (409) and an unknown colour (400)', async () => {
    await http.post('/categories').set(asAdmin()).send(category).expect(409);
    await http.post('/categories').set(asAdmin()).send({ ...category, id: 'x', accent: 'red' }).expect(400);
  });

  it('admins can reorder', async () => {
    await http.put('/categories/order').set(asAdmin()).send({ ids: ['events'] }).expect(204);
    await http.put('/categories/order').set(asAdmin()).send({ ids: ['ghost'] }).expect(404);
  });

  it('admins can edit', async () => {
    const res = await http.patch('/categories/events').set(asAdmin()).send({ tagline: 'New' }).expect(200);
    expect(res.body.tagline).toBe('New');
  });
});

describe('Projects', () => {
  let liveId: string;
  let draftId: string;

  it('admins create projects; duplicate slugs in a category get 409', async () => {
    liveId = (await http.post('/projects').set(asAdmin()).send(project()).expect(201)).body.id;
    draftId = (await http.post('/projects').set(asAdmin()).send(project({ slug: 'draft', published: false })).expect(201)).body.id;
    await http.post('/projects').set(asAdmin()).send(project()).expect(409);
  });

  it('visitors only see published projects; admins see drafts too', async () => {
    expect((await http.get('/projects').expect(200)).body.map((p: { id: string }) => p.id)).toEqual([liveId]);
    expect((await http.get('/projects').set(asAdmin()).expect(200)).body).toHaveLength(2);
    await http.get(`/projects/${draftId}`).expect(404);
    await http.get(`/projects/${draftId}`).set(asAdmin()).expect(200);
  });

  it('strips fields that are not in the DTO (cannot set order directly)', async () => {
    const res = await http.patch(`/projects/${liveId}`).set(asAdmin()).send({ title: 'Renamed', order: 99 }).expect(200);
    expect(res.body).toMatchObject({ title: 'Renamed', order: 0 });
  });

  it('reorders within the category', async () => {
    await http.put('/projects/order').set(asAdmin()).send({ ids: [draftId, liveId] }).expect(204);
    expect((await http.get('/projects').set(asAdmin())).body[0].id).toBe(draftId);
  });

  it('only the super admin can delete', async () => {
    const res = await http.delete(`/projects/${draftId}`).set(asAdmin()).expect(403);
    expect(res.body.message).toBe('Only the super admin can delete. Ask them to remove it.');
    await http.delete(`/projects/${draftId}`).set(asSuper()).expect(204);
  });

  it('a category with projects cannot be deleted', async () => {
    const res = await http.delete('/categories/events').set(asSuper()).expect(409);
    expect(res.body.message).toContain('still has 1 project');
  });
});

describe.each([
  ['services', { icon: 'movie', title: 'Filming', body: 'We film', img: '' }, 'title'],
  ['team', { name: 'Abel', role: 'Director', focus: '', experience: '', highlights: '', photo: '', accent: 'Lead' }, 'name'],
  ['clients', { name: 'Ethio Telecom', logo: '/logo/et.png' }, 'name'],
])('%s', (path, body, field) => {
  let id: string;

  it('admin adds and edits; anyone can read', async () => {
    id = (await http.post(`/${path}`).set(asAdmin()).send(body).expect(201)).body.id;
    await http.patch(`/${path}/${id}`).set(asAdmin()).send({ [field]: 'Changed' }).expect(200);
    expect((await http.get(`/${path}/${id}`).expect(200)).body[field]).toBe('Changed');
  });

  it('admin cannot delete (403), super admin can (204)', async () => {
    await http.delete(`/${path}/${id}`).set(asAdmin()).expect(403);
    await http.delete(`/${path}/${id}`).set(asSuper()).expect(204);
    await http.get(`/${path}/${id}`).expect(404);
  });

  it('lists in the saved order', async () => {
    const a = (await http.post(`/${path}`).set(asAdmin()).send(body).expect(201)).body.id;
    const b = (await http.post(`/${path}`).set(asAdmin()).send(body).expect(201)).body.id;
    await http.put(`/${path}/order`).set(asAdmin()).send({ ids: [b, a] }).expect(204);
    expect((await http.get(`/${path}`).expect(200)).body.map((x: { id: string }) => x.id)).toEqual([b, a]);
  });

  it('visitors cannot write', () => http.post(`/${path}`).send(body).expect(401));
});

describe('Home Page', () => {
  const home = {
    heroImage: '/hero.png',
    heroText: 'Stories in light',
    aboutParagraphs: ['One'],
    established: '2015',
    location: 'Addis Ababa',
    showreelYoutubeId: 'dQw4w9WgXcQ',
    showreelImage: '',
    highlights: [{ icon: 'movie', title: 'Film', body: 'We film' }],
    btsImages: [],
  };

  it('admin saves, visitors read', async () => {
    await http.put('/content/home').send(home).expect(401);
    await http.put('/content/home').set(asAdmin()).send(home).expect(200);
    expect((await http.get('/content/home').expect(200)).body).toEqual(home);
  });

  it('rejects a full YouTube link', () =>
    http.put('/content/home').set(asAdmin()).send({ ...home, showreelYoutubeId: 'https://youtu.be/x' }).expect(400));
});

describe('Contact & Social', () => {
  const site = {
    phone: '+251 900',
    email: 'hi@mihret.com',
    address: 'Addis Ababa',
    formRecipientEmail: '',
    footerTagline: 'Light',
    social: { youtube: 'https://youtube.com/@m', tiktok: '', facebook: '', instagram: '', telegram: 'https://t.me/m' },
  };

  it('admin saves, visitors read', async () => {
    await http.put('/content/site').set(asAdmin()).send(site).expect(200);
    expect((await http.get('/content/site').expect(200)).body).toEqual(site);
  });

  it('blocks javascript: links', async () => {
    const res = await http
      .put('/content/site')
      .set(asAdmin())
      .send({ ...site, social: { ...site.social, youtube: 'javascript:alert(1)' } })
      .expect(400);
    expect(res.body.message[0]).toContain('social.youtube');
  });
});

describe('Messages', () => {
  let id: string;

  it('visitors can send; the server sets createdAt and read', async () => {
    const res = await http
      .post('/messages')
      .send({ name: 'Abel', email: 'abel@test.com', message: 'Hello', read: true, createdAt: '2000-01-01' })
      .expect(201);
    id = res.body.id;
    expect(res.body.read).toBe(false);
    expect(res.body.createdAt).not.toBe('2000-01-01');
  });

  it('visitors cannot read messages; admins can and can mark them read', async () => {
    await http.get('/messages').expect(401);
    expect((await http.get('/messages').set(asAdmin()).expect(200)).body).toHaveLength(1);
    expect((await http.patch(`/messages/${id}`).set(asAdmin()).send({ read: true }).expect(200)).body.read).toBe(true);
    expect((await http.get(`/messages/${id}`).set(asAdmin()).expect(200)).body.name).toBe('Abel');
    await http.put('/messages/order').set(asAdmin()).send({ ids: [id] }).expect(204);
  });

  it('only the super admin can delete', async () => {
    await http.delete(`/messages/${id}`).set(asAdmin()).expect(403);
    await http.delete(`/messages/${id}`).set(asSuper()).expect(204);
  });

  it('rate-limits the contact form (5 per visitor per 10 minutes)', async () => {
    const send = () => http.post('/messages').send({ name: 'A', email: 'a@test.com', message: 'hi' });
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await send()).status);
    expect(codes).toContain(429);
  });
});

describe('Dashboard', () => {
  it('admins get the numbers; visitors get 401', async () => {
    await http.get('/dashboard/stats').expect(401);
    const res = await http.get('/dashboard/stats').set(asAdmin()).expect(200);
    expect(res.body).toMatchObject({ categories: 1, projects: { total: 1 } });
  });
});

describe('Uploads', () => {
  const png = Buffer.from('89504e470d0a1a0a', 'hex');

  it('admins upload images and the file is served back', async () => {
    const res = await http.post('/uploads').set(asAdmin()).attach('file', png, { filename: 'a.png', contentType: 'image/png' }).expect(201);
    expect(res.body.url).toMatch(/^http:\/\/api\.test\/uploads\/.+\.png$/);
    const served = await http.get(new URL(res.body.url).pathname).expect(200);
    expect(served.headers['content-security-policy']).toContain("default-src 'none'");
  });

  it('refuses non-images and visitors', async () => {
    await http.post('/uploads').set(asAdmin()).attach('file', Buffer.from('hi'), { filename: 'a.txt', contentType: 'text/plain' }).expect(400);
    await http.post('/uploads').attach('file', png, { filename: 'a.png', contentType: 'image/png' }).expect(401);
  });
});

describe('Admins (super admin only)', () => {
  it('admins cannot list or create admins', async () => {
    await http.get('/admins').set(asAdmin()).expect(403);
    await http.post('/admins').set(asAdmin()).send({ name: 'X', email: 'x@test.com', password: 'password1' }).expect(403);
  });

  it('super admin lists admins without password hashes', async () => {
    const res = await http.get('/admins').set(asSuper()).expect(200);
    expect(res.body.map((a: { email: string }) => a.email)).toEqual(['boss@test.com', 'sara@test.com']);
    expect(JSON.stringify(res.body)).not.toContain('password');
  });

  it('a promotion applies on the very next request', async () => {
    await http.patch(`/admins/${adminId}`).set(asSuper()).send({ role: 'super_admin' }).expect(200);
    await http.get('/admins').set(asAdmin()).expect(200);
    await http.patch(`/admins/${adminId}`).set(asSuper()).send({ role: 'admin' }).expect(200);
    await http.get('/admins').set(asAdmin()).expect(403);
  });

  it('rejects ids that are not UUIDs', () => http.delete('/admins/not-a-uuid').set(asSuper()).expect(400));
});

describe('Settings', () => {
  it('shows and edits your own account', async () => {
    expect((await http.get('/settings/account').set(asAdmin()).expect(200)).body).toEqual({
      email: 'sara@test.com',
      name: 'Sara',
      role: 'admin',
    });
    await http.patch('/settings/account').set(asAdmin()).send({ email: 'new@test.com' }).expect(400); // no password
    const res = await http.patch('/settings/account').set(asAdmin()).send({ name: 'Sara T.' }).expect(200);
    expect(res.body.name).toBe('Sara T.');
  });

  it('changing the password needs the current one, then logs out old sessions', async () => {
    await http.put('/settings/password').set(asAdmin()).send({ currentPassword: 'wrong', newPassword: 'sara-new-pass' }).expect(400);

    const res = await http
      .put('/settings/password')
      .set(asAdmin())
      .send({ currentPassword: 'sara-password', newPassword: 'sara-new-pass' })
      .expect(200);
    await http.get('/auth/me').set(asAdmin()).expect(401); // old token
    adminToken = res.body.accessToken;
    await http.get('/auth/me').set(asAdmin()).expect(200); // new token
  });

  it('a super-admin password reset logs the admin out', async () => {
    await http.put(`/admins/${adminId}/password`).set(asSuper()).send({ newPassword: 'reset-pass-1' }).expect(204);
    await http.get('/auth/me').set(asAdmin()).expect(401);
    adminToken = await login('sara@test.com', 'reset-pass-1');
  });

  it('a removed admin is locked out at once', async () => {
    await http.delete(`/admins/${adminId}`).set(asSuper()).expect(204);
    await http.get('/auth/me').set(asAdmin()).expect(401);
  });
});
