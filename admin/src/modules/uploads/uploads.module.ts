import { BadRequestException, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { UploadsController } from './uploads.controller';

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

@Module({
  imports: [
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dir = resolve(config.get<string>('uploads.dir')!);
        mkdirSync(dir, { recursive: true });
        return {
          storage: diskStorage({
            destination: dir,
            filename: (_req, file, cb) =>
              cb(null, `${Date.now()}-${randomUUID().slice(0, 8)}${IMAGE_TYPES[file.mimetype] ?? extname(file.originalname)}`),
          }),
          limits: { fileSize: config.get<number>('uploads.maxBytes'), files: 1 },
          fileFilter: (_req, file, cb) =>
            IMAGE_TYPES[file.mimetype]
              ? cb(null, true)
              : cb(new BadRequestException('Only images can be uploaded (JPG, PNG, WebP, GIF, AVIF, SVG)'), false),
        };
      },
    }),
  ],
  controllers: [UploadsController],
})
export class UploadsModule {}
