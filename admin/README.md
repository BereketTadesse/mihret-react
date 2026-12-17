# Mihret Admin API (NestJS)

Backend for the admin panel in `../src/admin`. It implements the contract in
[`../docs/admin-api-contract.md`](../docs/admin-api-contract.md), so the React app
works against it as soon as `VITE_API_URL` points here.

## Quick start

```bash
cd admin
npm install
cp .env.example .env        # then edit JWT_SECRET and ADMIN_PASSWORD
npm run seed                # load the site's current content
npm run start:dev           # http://localhost:3000
```

In the frontend's `.env.local`: `VITE_API_URL=http://localhost:3000`.

**API docs:** http://localhost:3000/docs (Swagger UI; raw OpenAPI JSON at `/docs-json`).
Log in with `POST /auth/login`, click **Authorize**, paste the `accessToken`, and every
endpoint can be tried from the page. Each summary starts with who may call it
(Public / Admin / Super admin). Request schemas come from the DTOs automatically
(`@nestjs/swagger` CLI plugin in `nest-cli.json`), so validation rules and docs stay in sync.
Docs are on unless `NODE_ENV=production`; set `SWAGGER_ENABLED=false` to turn them off in development. In production the server refuses to start with `SWAGGER_ENABLED=true`, a weak `JWT_SECRET`, or the example `ADMIN_PASSWORD`.

The first account is created on startup from `ADMIN_EMAIL` / `ADMIN_PASSWORD` as the
**super admin**, when no admin exists yet. Change that password afterwards.

## Roles and permissions

| | Super admin | Admin |
|---|---|---|
| View, add and edit all content | ✅ | ✅ |
| Delete content (projects, categories, services, team, clients, messages) | ✅ | ❌ 403 |
| Upload images | ✅ | ✅ |
| Own account: name, email, password (`/settings`) | ✅ | ✅ |
| Manage admins (`/admins`) | ✅ | ❌ 403 |

How a request is checked (two global guards, in `common/guards/`):

1. **JwtAuthGuard** (authentication). Verifies the token, then loads the admin from
   the database. It rejects the token if the admin was deleted or the token's `ver`
   no longer matches the admin's `tokenVersion`, which goes up on every password change.
   The role is always read from the database, so promotions and demotions apply at once.
   Routes marked `@Public()` let visitors through.
2. **RolesGuard** (authorization). Routes marked `@Roles(Role.SuperAdmin)` refuse
   everyone else with 403. Every content `DELETE` route and the whole `admins`
   controller carry it.

The JWT payload is `{ sub, email, ver }`. Login and `/auth/me` return
`{ email, name, role }`.

Safety rules in `admins.service.ts`: a super admin cannot delete themselves, change
their own role, or reset their own password through `/admins` (that is what
`/settings/password` is for), and the last super admin can never be removed or demoted.

## Structure

One module per admin sidebar item, plus shared infrastructure:

```
src/
├── main.ts                     bootstrap: CORS, validation, static /uploads
├── app.module.ts               wires every module
├── config/                     typed env (configuration.ts) + startup checks
├── database/
│   ├── data-source-options.ts  sqlite / mysql / postgres from DB_TYPE
│   ├── database.module.ts
│   └── seeds/                  seed.json + run-seed.ts
├── common/
│   ├── entities/ordered.entity.ts      id + order base for every collection
│   ├── services/collection.service.ts  shared list/get/create/update/delete/reorder
│   ├── guards/jwt-auth.guard.ts        global: everything needs a token unless @Public()
│   ├── guards/roles.guard.ts           global: enforces @Roles(...)
│   ├── decorators/                     @Public(), @Roles(), @CurrentUser()
│   ├── constants/                      roles, allowed icons and colours
│   ├── validators/is-safe-url.ts       blocks javascript:/data: links
│   ├── dto/reorder.dto.ts
│   └── utils/slug.ts
└── modules/
    ├── auth/           POST /auth/login, GET /auth/me
    ├── users/          admin accounts (used by auth + settings)
    ├── dashboard/      Dashboard         GET /dashboard/stats
    ├── projects/       Projects          /projects
    ├── categories/     Categories        /categories
    ├── services/       Services          /services
    ├── team/           Team              /team
    ├── clients/        Clients           /clients
    ├── home-content/   Home Page         /content/home
    ├── contact/        Contact & Social  /content/site
    ├── messages/       Messages          /messages
    ├── settings/       Settings          /settings/account, /settings/password
    ├── admins/         Admins            /admins (super admin only)
    ├── content-store/  key/value table behind home-content + contact
    └── uploads/        POST /uploads, files served at /uploads/<name>
```

Each feature module has the same shape:

```
projects/
├── dto/create-project.dto.ts   validation rules (class-validator)
├── dto/update-project.dto.ts   PartialType of create
├── project.entity.ts           database table
├── projects.service.ts         business rules (extends CollectionService)
├── projects.controller.ts      routes
└── projects.module.ts
```

### Adding a module

1. Copy `clients/` (the simplest one) and rename.
2. Edit the entity and the create DTO.
3. Add the module to `app.module.ts`.

## Endpoints beyond the contract

| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard/stats` | counts + 5 latest messages, one request |
| GET / PATCH | `/settings/account` | `{ name?, email?, currentPassword? }`. Changing the email needs `currentPassword`. |
| PUT | `/settings/password` | `{ currentPassword, newPassword }` → `{ accessToken }`. Every other session is logged out, so store the new token. |
| GET | `/admins` | super admin: `[{ id, email, name, role, createdAt }]` |
| POST | `/admins` | super admin: `{ name, email, password, role? }` (role defaults to `admin`) |
| PATCH | `/admins/:id` | super admin: `{ name?, email?, role? }` |
| PUT | `/admins/:id/password` | super admin: `{ newPassword }` → 204. Logs that admin out everywhere. |
| DELETE | `/admins/:id` | super admin → 204 |

## Notes

- **Database**: `DB_TYPE=better-sqlite3` needs no server. For production set `mysql` or `postgres` and the `DB_*` values.
  `DB_SYNCHRONIZE=true` creates tables automatically. Switch to migrations before you change the schema on a database with real data.
- **Validation**: every body goes through a DTO. Unknown fields are stripped, and each field reports one message.
  Image and link fields only accept `https://`/`http://` URLs or `/site/paths`. `icon` and category `accent` must be one of
  the frontend picker values in `common/constants/choices.ts` (keep it in sync with `src/admin/components/choices.ts`).
- **Projects**: without a token, `GET /projects` only returns published ones.
- **Contact form**: `POST /messages` is public and limited to 5 per IP per 10 minutes. A filled `website` field (honeypot) is silently dropped.
- **Uploads**: images only, `UPLOAD_MAX_MB` (default 10). Returned URLs use `PUBLIC_URL`.
- **Re-seed** after editing `../src/data`: `npm run seed:export && npm run seed -- --force` (admin accounts are kept, but this replaces all content, including messages).

## Testing

```bash
npm test              # unit tests (138): every service, guard, validator, DTO and the config
npm run test:e2e      # end-to-end (45): the whole app over HTTP, one block per module
npm run test:cov      # unit-test coverage, in coverage/
npm run test:e2e:cov  # end-to-end coverage, in coverage-e2e/ (this is where controllers are measured)
```

Neither touches MySQL or your uploads: tests use a fresh in-memory SQLite database
(`src/testing/test-db.ts`, `test/setup-env.ts`) and a temp upload folder.

- Unit tests sit next to the code (`*.spec.ts`). Services run real queries against the
  in-memory database instead of mocked repositories.
- `src/modules/dto-validation.spec.ts` also checks that all of `seed.json` (the real site
  content) passes validation, so tightening a rule cannot break existing content unnoticed.
- `test/app.e2e-spec.ts` covers each module as visitor, admin and super admin
  (401/403 rules, validation, rate limiting, logout after password change).

NestJS 12 ships as ES modules, so the scripts run Jest with Node's
`--experimental-vm-modules` flag. Use the npm scripts rather than calling `jest` directly.
