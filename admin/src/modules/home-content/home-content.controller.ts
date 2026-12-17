import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { HomeContentDto } from './dto/home-content.dto';
import { HomeContentService } from './home-content.service';

/** Admin nav: "Home Page". */
@ApiTags('Home Page')
@ApiBearerAuth()
@Controller('content/home')
export class HomeContentController {
  constructor(private readonly service: HomeContentService) {}

  @ApiOperation({ summary: 'Public: home page content' })
  @Public()
  @Get()
  get() {
    return this.service.get();
  }

  @ApiOperation({ summary: 'Admin: replace the home page content (send the whole document)' })
  @Put()
  update(@Body() dto: HomeContentDto) {
    return this.service.update(dto);
  }
}
