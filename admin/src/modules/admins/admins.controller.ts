import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminsService } from './admins.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { AdminViewDto } from './dto/admin-view.dto';

/** Admin accounts. Super admin only (whole controller). */
@Roles(Role.SuperAdmin)
@ApiTags('Admins')
@ApiBearerAuth()
@Controller('admins')
export class AdminsController {
  constructor(private readonly service: AdminsService) {}

  @ApiOperation({ summary: 'Super admin: list all admins' })
  @Get()
  list(): Promise<AdminViewDto[]> {
    return this.service.list();
  }

  @ApiOperation({ summary: 'Super admin: add an admin (role defaults to admin)' })
  @Post()
  create(@Body() dto: CreateAdminDto): Promise<AdminViewDto> {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'Super admin: change an admin\'s name, email or role (not your own role)' })
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminDto,
  ): Promise<AdminViewDto> {
    return this.service.update(actor.sub, id, dto);
  }

  @ApiOperation({ summary: 'Super admin: set a new password for an admin who forgot theirs. Logs them out everywhere' })
  @Put(':id/password')
  @HttpCode(204)
  resetPassword(@CurrentUser() actor: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: ResetPasswordDto) {
    return this.service.resetPassword(actor.sub, id, dto.newPassword);
  }

  @ApiOperation({ summary: 'Super admin: remove an admin (not yourself, never the last super admin)' })
  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() actor: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(actor.sub, id);
  }
}
