/* Fail fast on startup when required settings are missing. */
const WEAK_ADMIN_PASSWORDS = ['change-me-now', 'change-me', 'password', 'admin'];

export function validateEnv(env: Record<string, unknown>) {
  const problems: string[] = [];
  const secret = String(env.JWT_SECRET ?? '');
  if (!secret) problems.push('JWT_SECRET is required');
  if (env.NODE_ENV === 'production') {
    if (secret === 'change-me' || secret.length < 32) {
      problems.push('JWT_SECRET must be a random string of at least 32 characters in production');
    }
    const password = String(env.ADMIN_PASSWORD ?? '');
    if (password && (WEAK_ADMIN_PASSWORDS.includes(password) || password.length < 12)) {
      problems.push('ADMIN_PASSWORD must not be the example value and must be at least 12 characters in production');
    }
    if (env.SWAGGER_ENABLED === 'true') {
      problems.push('SWAGGER_ENABLED=true exposes the API docs publicly; remove it in production');
    }
  }
  const type = String(env.DB_TYPE ?? 'better-sqlite3');
  if (!['better-sqlite3', 'mysql', 'postgres'].includes(type)) {
    problems.push(`DB_TYPE must be better-sqlite3, mysql or postgres (got "${type}")`);
  }
  if (problems.length) throw new Error(`Invalid environment:\n - ${problems.join('\n - ')}`);
  return env;
}
