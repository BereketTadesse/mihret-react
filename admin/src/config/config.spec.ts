import { buildDataSourceOptions } from '../database/data-source-options';
import configuration from './configuration';
import { validateEnv } from './env.validation';

describe('validateEnv (startup checks)', () => {
  it('accepts a normal development setup', () => {
    expect(() => validateEnv({ JWT_SECRET: 'dev', DB_TYPE: 'mysql' })).not.toThrow();
  });

  it('requires JWT_SECRET', () => {
    expect(() => validateEnv({})).toThrow('JWT_SECRET is required');
  });

  it('refuses a weak secret in production', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', JWT_SECRET: 'change-me' })).toThrow('at least 32 characters');
    expect(() => validateEnv({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) })).not.toThrow();
  });

  it('refuses the example admin password in production', () => {
    const prod = { NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) };
    expect(() => validateEnv({ ...prod, ADMIN_PASSWORD: 'change-me-now' })).toThrow('ADMIN_PASSWORD');
    expect(() => validateEnv({ ...prod, ADMIN_PASSWORD: 'short' })).toThrow('ADMIN_PASSWORD');
    expect(() => validateEnv({ ...prod, ADMIN_PASSWORD: 'a-long-real-password' })).not.toThrow();
    expect(() => validateEnv({ JWT_SECRET: 'dev', ADMIN_PASSWORD: 'change-me-now' })).not.toThrow(); // dev is fine
  });

  it('refuses public API docs in production', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32), SWAGGER_ENABLED: 'true' })).toThrow('SWAGGER_ENABLED');
  });

  it('refuses an unknown database type', () => {
    expect(() => validateEnv({ JWT_SECRET: 'x', DB_TYPE: 'mongodb' })).toThrow('DB_TYPE must be');
  });
});

describe('configuration', () => {
  const withEnv = (env: NodeJS.ProcessEnv) => {
    const saved = process.env;
    process.env = env;
    try {
      return configuration();
    } finally {
      process.env = saved;
    }
  };

  it('has safe defaults', () => {
    const c = withEnv({});
    expect(c).toMatchObject({ port: 3000, publicUrl: 'http://localhost:3000', corsOrigins: ['http://localhost:5173'], swaggerEnabled: true });
    expect(c.uploads.maxBytes).toBe(10 * 1024 * 1024);
  });

  it('reads the environment', () => {
    const c = withEnv({
      PORT: '8080',
      PUBLIC_URL: 'https://api.mihret.com/',
      CORS_ORIGINS: 'https://a.com, https://b.com,',
      UPLOAD_MAX_MB: '2',
    });
    expect(c.port).toBe(8080);
    expect(c.publicUrl).toBe('https://api.mihret.com'); // trailing slash removed
    expect(c.corsOrigins).toEqual(['https://a.com', 'https://b.com']);
    expect(c.uploads.maxBytes).toBe(2 * 1024 * 1024);
  });

  it('turns Swagger off in production by default', () => {
    expect(withEnv({ NODE_ENV: 'production' }).swaggerEnabled).toBe(false);
  });

  it('defaults to one trusted proxy and one-day tokens', () => {
    expect(withEnv({})).toMatchObject({ trustProxy: 1, jwt: { expiresIn: '1d' } });
    expect(withEnv({ TRUST_PROXY: '0' }).trustProxy).toBe(0);
  });
});

describe('buildDataSourceOptions', () => {
  it('defaults to a SQLite file', () => {
    expect(buildDataSourceOptions({})).toMatchObject({ type: 'better-sqlite3', database: 'data.sqlite', synchronize: true });
  });

  it('builds MySQL options with utf8mb4 (Amharic and emoji)', () => {
    expect(
      buildDataSourceOptions({ DB_TYPE: 'mysql', DB_HOST: 'db', DB_USER: 'u', DB_PASSWORD: 'p', DB_NAME: 'mihret', DB_SYNCHRONIZE: 'false' }),
    ).toMatchObject({ type: 'mysql', host: 'db', port: 3306, username: 'u', password: 'p', database: 'mihret', charset: 'utf8mb4', synchronize: false });
  });

  it('uses port 5432 for Postgres by default', () => {
    expect(buildDataSourceOptions({ DB_TYPE: 'postgres' })).toMatchObject({ type: 'postgres', port: 5432 });
  });
});
