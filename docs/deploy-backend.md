# Deploying the admin API to Yegara (DirectAdmin)

Goal: the NestJS backend runs at **https://api.mihretmultimedia.com**, using a MariaDB
database on the same hosting account. The public website stays where it is.

```
Browser ──► mihretmultimedia.com          (React site, public_html, deployed by GitHub Actions)
        └─► api.mihretmultimedia.com      (this API, "Setup Node.js App")
                    └─► MariaDB  mihretba_api   (localhost on the host)
```

## What you upload

Run on your computer, in `admin/`:

```bash
npm run bundle
```

This creates two files in `admin/release/`:

| File | What it is | Where it goes |
|---|---|---|
| `mihret-api.zip` | Compiled API, `app.js` start file, `package.json`, `env.production.example` | Extract into the Node.js app folder |
| `mihret-database.sql` | All tables, the site content (5 categories, 30 projects, 8 services, 9 team, 15 clients, home and contact text). No admins and no messages. | Import with phpMyAdmin |

---

## Step 0. Check that the plan supports Node.js

In DirectAdmin, look under **Extra Features** (or **Advanced Features**) for
**Setup Node.js App** (sometimes called **Node.js Selector**).

- **It's there:** continue. Note the highest Node.js version it offers. You need **22 or newer**
  (20.19 is the absolute minimum).
- **It's not there:** stop here. The plan can only run PHP, so the API needs a plan with
  Node.js, or a different host. Ask Yegara support: *"Does my plan support Node.js
  applications (CloudLinux Node.js Selector / Passenger)? Which versions?"*

## Step 1. Create the database

1. **Account Manager → MySQL Management → Create new Database**.
2. Database name: `api`. The panel adds your prefix, giving **`mihretba_api`**.
3. Database user: `api` → **`mihretba_api`**. Click **Generate** for the password,
   and **copy the password somewhere safe**. You need it in Step 5.
4. Create. The user automatically gets all privileges on the database.

## Step 2. Import the tables and content

1. On the MySQL Management page, open **phpMyAdmin** and log in.
2. Click **`mihretba_api`** in the left list.
3. **Import** tab → **Choose file** → `mihret-database.sql` → **Import** (or **Go**).
4. You should see 8 tables: `admin_users`, `categories`, `clients`, `content_entries`,
   `messages`, `projects`, `services`, `team_members`. `projects` has 30 rows.

Import it only once, into an empty database. Importing again replaces the content tables
with the original content.

## Step 3. Create the subdomain and its HTTPS certificate

1. **Account Manager → Subdomain Management** → add **`api`**.
2. **Security → SSL Certificates** → Let's Encrypt. Make sure **api.mihretmultimedia.com**
   is ticked, then save. Wait until the certificate is issued.

## Step 4. Create the Node.js app

**Extra Features → Setup Node.js App → Create Application**:

| Setting | Value |
|---|---|
| Node.js version | the highest offered, **22 or newer** |
| Application mode | **Production** |
| Application root | `mihret-api` |
| Application URL | `api.mihretmultimedia.com` |
| Application startup file | `app.js` |

Click **Create**, then **Stop App** for now.

## Step 5. Upload the code and settings

1. **File Manager** → open your home folder (`/home/mihretba`). The folder `mihret-api` now
   exists.
2. Upload **`mihret-api.zip`** to the home folder and **Extract** it there. It unpacks into
   `mihret-api/`. Replace the sample `app.js` the panel created if it asks.
3. In `mihret-api/`, rename **`env.production.example` → `.env`** and edit it:
   - `DB_NAME` and `DB_USER`: the full names from Step 1 (`mihretba_api`).
   - `DB_PASSWORD`: the password from Step 1.
   - `JWT_SECRET`: a long random string. Make one on your computer with
     `openssl rand -hex 32`. Never reuse the one from your local `.env`.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the first super admin's login. Use a real email and a
     strong password of 12+ characters (not `change-me-now`; the API refuses weak values).
4. Save.

## Step 6. Install packages and start

1. Back in **Setup Node.js App**, open the app → **Run NPM Install**. Wait for it to finish.
   It takes a few minutes.
   (`better-sqlite3` is optional and may be skipped. That is fine; MySQL doesn't need it.)
2. Click **Start App** (or **Restart**).

## Step 7. Check that it works

Open these in a browser:

| URL | Expected |
|---|---|
| https://api.mihretmultimedia.com/services | JSON list of 8 services |
| https://api.mihretmultimedia.com/content/site | JSON with the phone, email and address |
| https://api.mihretmultimedia.com/docs | "Not Found" (API docs are switched off in production, on purpose) |

On the first start the API creates the super admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
In phpMyAdmin, `admin_users` now has one row.

After your first successful login, you can delete the `ADMIN_PASSWORD` line from `.env`. Change
your password under **Settings** in the admin panel from then on.

## Step 8. Connect the website to the API

This step changes the live site, so do it only after Step 7 works.
The website build needs to know the API address. In `.github/workflows/deploy.yml`, give the
build step the variable:

```yaml
      - name: Build Application
        run: npm run build
        env:
          VITE_API_URL: https://api.mihretmultimedia.com
```

Push to `main`. After the workflow finishes, https://mihretmultimedia.com/admin logs in against
the real API, and the public pages read their content from the database.

---

## Updating the API later

1. `cd admin && npm run bundle`
2. File Manager: in `mihret-api/`, delete the old `dist` folder, then upload and extract the new
   `mihret-api.zip` over it. Keep `.env` and `uploads/` as they are.
3. If `package.json` changed: **Run NPM Install**.
4. **Restart** the app.

Do **not** import `mihret-database.sql` again: it would replace the live content.

## Backups

- **Database:** phpMyAdmin → `mihretba_api` → **Export** → Quick → SQL. Or use DirectAdmin's
  backup tool.
- **Images:** download `mihret-api/uploads/`. The database stores only the image links; the
  files themselves live here.

## Troubleshooting

| What you see | Where to look / what to do |
|---|---|
| "Incomplete response" / 503 page | `mihret-api/stderr.log` in File Manager shows the real error |
| `Invalid environment: …` in the log | A `.env` value is missing or too weak. The message says which one. |
| `Access denied for user` | Wrong `DB_USER` or `DB_PASSWORD`, or the user isn't attached to the database (Step 1) |
| `Table … doesn't exist` | The SQL import (Step 2) didn't run on `mihretba_api` |
| `ERR_REQUIRE_ESM` or a syntax error at start | The Node.js version is too old. Pick 22+ in the app settings and restart. |
| Website says it can't reach the server | `CORS_ORIGINS` in `.env` must list `https://mihretmultimedia.com` (and `www.` if used) |
| Uploads fail | The `mihret-api/uploads` folder must exist and be writable |
