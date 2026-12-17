import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UploadsController } from './uploads.controller';

describe('UploadsController', () => {
  const controller = new UploadsController(new ConfigService({ publicUrl: 'https://api.mihret.com' }));

  it('returns the public URL of the saved file', () => {
    expect(controller.upload({ filename: '123-abc.png' } as Express.Multer.File)).toEqual({
      url: 'https://api.mihret.com/uploads/123-abc.png',
    });
  });

  it('refuses a request without a file', () => {
    expect(() => controller.upload(undefined)).toThrow(BadRequestException);
  });
});
