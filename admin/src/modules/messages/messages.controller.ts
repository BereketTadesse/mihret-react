import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/constants/roles';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessagesService } from './messages.service';

/** Everything here is admin-only except POST, which the public contact form uses. */
@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private readonly service: MessagesService) {}

  @ApiOperation({ summary: 'Admin: list all messages, sorted by order' })
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'Admin: get one message' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Public: contact form submission. Max 5 per visitor per 10 minutes' })
  @Public()
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  @Post()
  create(@Body() dto: CreateMessageDto) {
    return this.service.submit(dto);
  }

  @ApiOperation({ summary: 'Admin: save a new order (order = position in ids)' })
  @Put('order')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorder(dto.ids);
  }

  @ApiOperation({ summary: 'Admin: mark a message read or unread' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMessageDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Super admin: delete a message' })
  @Roles(Role.SuperAdmin)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
