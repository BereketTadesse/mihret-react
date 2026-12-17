import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { resolve } from 'path';
import { setupSwagger } from './config/swagger';

/** Global app settings. Shared by main.ts and the e2e tests so both run the same setup. */
export function configureApp(app: NestExpressApplication) {
  const config = app.get(ConfigService);

  // Needed behind a reverse proxy (cPanel/Passenger, nginx) so rate limits see the real client IP.
  app.set('trust proxy', 1);

  app.enableCors({
    origin: config.get<string[]>('corsOrigins'),
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip unknown fields
      transform: true,
      stopAtFirstError: true, // one clear message per field
    }),
  );

  // Uploaded images. The CSP stops scripts inside uploaded SVGs from running.
  app.useStaticAssets(resolve(config.get<string>('uploads.dir')!), {
    prefix: '/uploads/',
    maxAge: '30d',
    setHeaders: (res) => {
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  });

  if (config.get<boolean>('swaggerEnabled')) setupSwagger(app);
  return app;
}
