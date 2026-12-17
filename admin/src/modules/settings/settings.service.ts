import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { toPublicUser } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

/** Every admin manages their own account here, whatever their role. */
@Injectable()
export class SettingsService {
  constructor(
    private readonly users: UsersService,
    private readonly auth: AuthService,
  ) {}

  async getAccount(userId: string) {
    return toPublicUser(await this.users.findByIdOrFail(userId));
  }

  async updateAccount(userId: string, dto: UpdateAccountDto) {
    const user = await this.users.findByIdWithPassword(userId);
    const emailChanges = !!dto.email && dto.email.toLowerCase().trim() !== user.email;
    if (emailChanges) await this.assertPassword(user, dto.currentPassword, 'Enter your current password to change your email');
    return toPublicUser(await this.users.update(userId, { name: dto.name, email: dto.email }));
  }

  /**
   * Needs the current password. Logs out every other session and returns a
   * fresh token so this browser stays logged in.
   */
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.users.findByIdWithPassword(userId);
    await this.assertPassword(user, dto.currentPassword, 'Current password is wrong');
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('New password must be different from the current one');
    }
    const updated = await this.users.setPassword(userId, dto.newPassword);
    return { accessToken: await this.auth.issueToken(updated) };
  }

  private async assertPassword(user: Parameters<UsersService['verifyPassword']>[0], password: string | undefined, message: string) {
    if (!password || !(await this.users.verifyPassword(user, password))) throw new BadRequestException(message);
  }
}
