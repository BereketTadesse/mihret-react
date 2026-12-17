import { BadRequestException, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadResponseDto } from './dto/upload-response.dto';

/** POST /uploads with multipart field "file". Files are served back from GET /uploads/<name>. */
@ApiTags('Uploads')
@ApiBearerAuth()
@Controller('uploads')
export class UploadsController {
  constructor(private readonly config: ConfigService) {}

  @ApiOperation({ summary: 'Admin: upload one image (field "file"). Returns its public URL' })
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file?: Express.Multer.File): UploadResponseDto {
    if (!file) throw new BadRequestException('No file received (expected form field "file")');
    return { url: `${this.config.get('publicUrl')}/uploads/${file.filename}` };
  }
}
