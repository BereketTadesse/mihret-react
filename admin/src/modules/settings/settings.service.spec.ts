import { BadRequestException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { TestingModule } from '@nestjs/testing';
import { Role } from '../../common/constants/roles';
import { createTestModule } from '../../testing/test-db';
import { AuthService } from '../auth/auth.service';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let moduleRef: TestingModule;
  let settings: SettingsService;
  let users: UsersService;
  let me: User;

  beforeEach(async () => {
    moduleRef = await createTestModule({
      imports: [JwtModule.register({ secret: 'test-secret' })],
      providers: [SettingsService, AuthService, UsersService],
    });
    settings = moduleRef.get(SettingsService);
    users = moduleRef.get(UsersService);
    me = await users.create({ email: 'sara@test.com', password: 'password1', name: 'Sara', role: Role.Admin });
  });
  afterEach(() => moduleRef.close());

  describe('changePassword', () => {
    it('needs the right current password', async () => {
      await expect(settings.changePassword(me.id, { currentPassword: 'wrong', newPassword: 'password2' })).rejects.toThrow(
        'Current password is wrong',
      );
    });

    it('refuses reusing the current password', async () => {
      await expect(settings.changePassword(me.id, { currentPassword: 'password1', newPassword: 'password1' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('changes it, invalidates old tokens and returns a new token', async () => {
      const { accessToken } = await settings.changePassword(me.id, { currentPassword: 'password1', newPassword: 'password2' });
      const fresh = (await users.findById(me.id))!;
      expect(fresh.tokenVersion).toBe(1);
      expect(moduleRef.get(JwtService).verify(accessToken).ver).toBe(1);
      expect(await users.verifyPassword(await users.findByIdWithPassword(me.id), 'password2')).toBe(true);
    });
  });

  describe('updateAccount', () => {
    it('changes the name without a password', async () => {
      expect(await settings.updateAccount(me.id, { name: 'Sara T.' })).toMatchObject({ name: 'Sara T.' });
    });

    it('needs the current password to change the email', async () => {
      await expect(settings.updateAccount(me.id, { email: 'new@test.com' })).rejects.toThrow('Enter your current password');
      await expect(settings.updateAccount(me.id, { email: 'new@test.com', currentPassword: 'wrong' })).rejects.toThrow(
        BadRequestException,
      );
      await expect(
        settings.updateAccount(me.id, { email: 'new@test.com', currentPassword: 'password1' }),
      ).resolves.toMatchObject({ email: 'new@test.com' });
    });

    it('does not ask for a password when the email is unchanged', async () => {
      await expect(settings.updateAccount(me.id, { email: 'SARA@test.com', name: 'S' })).resolves.toMatchObject({ name: 'S' });
    });
  });
});
