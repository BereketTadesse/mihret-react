import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { ContactService } from './contact.service';
import { SiteSettingsDto } from './dto/site-settings.dto';

/** Admin nav: "Contact & Social". Phone, email, address, footer and social links. */
@ApiTags('Contact & Social')
@ApiBearerAuth()
@Controller('content/site')
export class ContactController {
  constructor(private readonly service: ContactService) {}

  @ApiOperation({ summary: 'Public: phone, email, address, footer and social links' })
  @Public()
  @Get()
  get() {
    return this.service.get();
  }

  @ApiOperation({ summary: 'Admin: replace contact and social settings (send the whole document)' })
  @Put()
  update(@Body() dto: SiteSettingsDto) {
    return this.service.update(dto);
  }
}
