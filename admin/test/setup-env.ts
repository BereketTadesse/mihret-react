/* Runs before the e2e tests import the app: a throwaway in-memory database
   and temp upload folder, so the tests never touch MySQL or real files. */
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

Object.assign(process.env, {
  NODE_ENV: 'test',
  DB_TYPE: 'better-sqlite3',
  DB_PATH: ':memory:',
  DB_SYNCHRONIZE: 'true',
  JWT_SECRET: 'e2e-secret',
  JWT_EXPIRES_IN: '1h',
  ADMIN_EMAIL: 'boss@test.com',
  ADMIN_PASSWORD: 'boss-password',
  ADMIN_NAME: 'Boss',
  PUBLIC_URL: 'http://api.test',
  CORS_ORIGINS: 'http://localhost:5173',
  UPLOAD_DIR: mkdtempSync(join(tmpdir(), 'mihret-e2e-uploads-')),
  UPLOAD_MAX_MB: '1',
  SWAGGER_ENABLED: 'false',
});
