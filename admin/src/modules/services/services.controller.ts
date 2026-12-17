import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/constants/roles';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServicesService } from './services.service';

@ApiTags('Services')
@ApiBearerAuth()
@Controller('services')
export class ServicesController {
  constructor(private readonly service: ServicesService) {}

  @ApiOperation({ summary: 'Public: list all services, sorted by order' })
  @Public()
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'Public: get one service' })
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Admin: add a service' })
  @Post()
  create(@Body() dto: CreateServiceDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'Admin: save a new order (order = position in ids)' })
  @Put('order')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorder(dto.ids);
  }

  @ApiOperation({ summary: 'Admin: edit a service (send only the fields that change)' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Super admin: delete a service' })
  @Roles(Role.SuperAdmin)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
