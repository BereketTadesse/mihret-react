import { join } from 'path';
import type { DataSourceOptions } from 'typeorm';

/* Shared by the Nest app and the standalone seed script. */
export function buildDataSourceOptions(env: NodeJS.ProcessEnv = process.env): DataSourceOptions {
  const entities = [join(__dirname, '..', '**', '*.entity.{ts,js}')];
  const synchronize = (env.DB_SYNCHRONIZE ?? 'true') === 'true';
  const type = env.DB_TYPE ?? 'better-sqlite3';

  if (type === 'mysql' || type === 'postgres') {
    return {
      type,
      host: env.DB_HOST ?? 'localhost',
      port: parseInt(env.DB_PORT ?? (type === 'mysql' ? '3306' : '5432'), 10),
      username: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME ?? 'mihret',
      entities,
      synchronize,
      ...(type === 'mysql' ? { charset: 'utf8mb4' } : {}),
    } as DataSourceOptions;
  }

  return {
    type: 'better-sqlite3',
    database: env.DB_PATH ?? 'data.sqlite',
    entities,
    synchronize,
  };
}
