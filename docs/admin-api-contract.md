# Admin API contract (for the NestJS backend)

The React frontend is already built against this contract. Set `VITE_API_URL` to the API base URL and the site and admin switch from the in-browser demo data to the API. The client is `src/content/api/httpApi.ts`, and the record shapes are in `src/content/types.ts`.

## Conventions

- JSON in, JSON out. Errors use Nest's default body, `{ "statusCode": 400, "message": "…" | ["…"] }`. The `message` text is shown to the admin as is.
- Authenticated requests send `Authorization: Bearer <accessToken>`.
- Every collection record has `id: string` and `order: number`. `id` is supplied by the client only for categories (it becomes the URL slug). Otherwise the server generates it.
- `GET` list endpoints return items sorted by `order` ascending.
- `DELETE` and `PUT …/order` may return `204 No Content`.
- The public site reads everything without a token, so list and `GET` endpoints must be public. For `/projects`, return only `published: true` items when there is no token. The frontend filters again either way.

## Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ accessToken, user: { email, name } }` |
| GET | `/auth/me` | none | `{ email, name, role }` (401 if the token is invalid) |

`role` is `super_admin` or `admin`. Admins get `403` on every `DELETE` and on `/admins`, so the UI should hide those actions for them. The `message` explains why.
`POST /auth/login` also returns `role` inside `user`.

### Account and admins

| Method | Path | Who | Body | Response |
|---|---|---|---|---|
| PATCH | `/settings/account` | any | `{ name?, email?, currentPassword? }` (password required to change email) | `{ email, name, role }` |
| PUT | `/settings/password` | any | `{ currentPassword, newPassword }` | `{ accessToken }`: replace the stored token, the old one stops working |
| GET | `/admins` | super admin | none | `{ id, email, name, role, createdAt }[]` |
| POST | `/admins` | super admin | `{ name, email, password, role? }` | created admin |
| PATCH | `/admins/:id` | super admin | `{ name?, email?, role? }` | updated admin |
| PUT | `/admins/:id/password` | super admin | `{ newPassword }` | 204 |
| DELETE | `/admins/:id` | super admin | none | 204 |

## Collections

The same 6 endpoints exist for each of `categories`, `projects`, `services`, `team`, `clients` and `messages`:

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/:collection` | public* | none | `Record[]` |
| GET | `/:collection/:id` | public* | none | `Record` |
| POST | `/:collection` | admin** | record without `order` (`id` optional) | created `Record` |
| PATCH | `/:collection/:id` | admin | partial record | updated `Record` |
| DELETE | `/:collection/:id` | super admin | none | 204 |
| PUT | `/:collection/order` | admin | `{ ids: string[] }` (new order; set `order` = index) | 204 |

\* `messages` reads are admin-only.
\*\* `POST /messages` is **public**: the contact form sends `{ name, email, message, createdAt, read: false }`. Add rate limiting and spam protection, and set `createdAt` and `read` on the server.

Rules the UI relies on:
- `projects`: `(categoryId, slug)` must be unique. Return 409 with a clear message.
- `categories`: refuse `DELETE` while projects still reference the category. The UI already blocks it.
- `PUT /projects/order` receives the ids of one category only.

### Records

```ts
Category { id, order, label, icon, accent, tagline, serviceImage, serviceDescription }
Project  { id, order, categoryId, slug, title, type, client, crew, description, fullDescription,
           images: string[], featured: boolean, published: boolean, year, location }
Service  { id, order, icon, title, body, img }
TeamMember { id, order, name, role, focus, experience, highlights, photo, accent }
Client   { id, order, name, logo }
Message  { id, order, name, email, message, createdAt (ISO), read: boolean }
```

`icon` is a Material Symbols name. `accent` is one of the Tailwind gradient classes in `src/admin/components/choices.ts`.

## Singletons

| Method | Path | Auth | Body / Response |
|---|---|---|---|
| GET | `/content/home` | public | `HomeContent` |
| PUT | `/content/home` | admin | `HomeContent` → `HomeContent` |
| GET | `/content/site` | public | `SiteSettings` |
| PUT | `/content/site` | admin | `SiteSettings` → `SiteSettings` |

```ts
HomeContent {
  heroImage, heroText, aboutParagraphs: string[], established, location,
  showreelYoutubeId, showreelImage,
  highlights: { icon, title, body }[],   // 3 items
  btsImages: string[]                    // 3 items
}
SiteSettings {
  phone, email, address, formRecipientEmail, footerTagline,
  social: { youtube, tiktok, facebook, instagram, telegram }
}
```

## Uploads

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/uploads` | admin | `multipart/form-data` with field `file` (images only) | `{ url }`: an absolute or site-relative URL |

## Seeding

Seed the database with the current content. `buildSeed()` in `src/content/seed.ts` produces exactly these records from the files in `src/data/`.

## CORS

Allow the site's origin (for example `https://mihretmultimedia.com`), plus `http://localhost:5173` for development, with the `Authorization` and `Content-Type` headers.
