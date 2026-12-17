import { Body, Controller, Get, Patch, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { SettingsService } from './settings.service';
import { AccessTokenDto, AdminProfileDto } from '../auth/dto/auth-response.dto';

/** Admin nav: "Settings". The logged-in admin's own account (any role). */
@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @ApiOperation({ summary: 'Admin: your own account' })
  @Get('account')
  getAccount(@CurrentUser() user: AuthUser): Promise<AdminProfileDto> {
    return this.service.getAccount(user.sub);
  }

  @ApiOperation({ summary: 'Admin: change your name or email (a new email needs currentPassword)' })
  @Patch('account')
  updateAccount(@CurrentUser() user: AuthUser, @Body() dto: UpdateAccountDto): Promise<AdminProfileDto> {
    return this.service.updateAccount(user.sub, dto);
  }

  /** Returns { accessToken }: the old token stops working, so the client must swap it in. */
  @ApiOperation({ summary: 'Admin: change your password. Returns a new accessToken; all older tokens stop working' })
  @Put('password')
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto): Promise<AccessTokenDto> {
    return this.service.changePassword(user.sub, dto);
  }
}
