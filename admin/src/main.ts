import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = configureApp(await NestFactory.create<NestExpressApplication>(AppModule));
  const config = app.get(ConfigService);

  app.enableShutdownHooks();
  const port = config.get<number>('port')!;
  await app.listen(port);
  Logger.log(`Admin API listening on http://localhost:${port}`, 'Bootstrap');
  if (config.get<boolean>('swaggerEnabled')) Logger.log(`API docs at http://localhost:${port}/docs`, 'Bootstrap');
}
bootstrap();
