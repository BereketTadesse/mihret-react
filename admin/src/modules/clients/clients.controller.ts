import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/constants/roles';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientsService } from './clients.service';

@ApiTags('Clients')
@ApiBearerAuth()
@Controller('clients')
export class ClientsController {
  constructor(private readonly service: ClientsService) {}

  @ApiOperation({ summary: 'Public: list all clients, sorted by order' })
  @Public()
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'Public: get one client' })
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Admin: add a client' })
  @Post()
  create(@Body() dto: CreateClientDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'Admin: save a new order (order = position in ids)' })
  @Put('order')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorder(dto.ids);
  }

  @ApiOperation({ summary: 'Admin: edit a client (send only the fields that change)' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateClientDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Super admin: delete a client' })
  @Roles(Role.SuperAdmin)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
