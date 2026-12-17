/* Typed view of the environment. Everything the app reads from .env goes through here. */
export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  publicUrl: (process.env.PUBLIC_URL ?? `http://localhost:${process.env.PORT ?? 3000}`).replace(/\/+$/, ''),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  /** API docs at /docs. On by default, except when NODE_ENV=production. */
  swaggerEnabled: (process.env.SWAGGER_ENABLED ?? (process.env.NODE_ENV === 'production' ? 'false' : 'true')) === 'true',
  jwt: {
    secret: process.env.JWT_SECRET ?? '',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  admin: {
    email: process.env.ADMIN_EMAIL ?? '',
    password: process.env.ADMIN_PASSWORD ?? '',
    name: process.env.ADMIN_NAME ?? 'Admin',
  },
  uploads: {
    dir: process.env.UPLOAD_DIR ?? 'uploads',
    maxBytes: parseFloat(process.env.UPLOAD_MAX_MB ?? '10') * 1024 * 1024,
  },
});

export type AppConfig = ReturnType<typeof import('./configuration').default>;
