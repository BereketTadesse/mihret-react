import { UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { TestingModule } from '@nestjs/testing';
import { Role } from '../../common/constants/roles';
import { createTestModule } from '../../testing/test-db';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let moduleRef: TestingModule;
  let auth: AuthService;
  let users: UsersService;

  beforeEach(async () => {
    moduleRef = await createTestModule({
      imports: [JwtModule.register({ secret: 'test-secret' })],
      providers: [AuthService, UsersService],
    });
    auth = moduleRef.get(AuthService);
    users = moduleRef.get(UsersService);
    await users.create({ email: 'sara@test.com', password: 'password1', name: 'Sara', role: Role.Admin });
  });
  afterEach(() => moduleRef.close());

  it('logs in with the right password (email case-insensitive) and returns user + role', async () => {
    const res = await auth.login('SARA@test.com', 'password1');
    expect(res.user).toEqual({ email: 'sara@test.com', name: 'Sara', role: Role.Admin });
    const payload = moduleRef.get(JwtService).verify(res.accessToken);
    expect(payload).toMatchObject({ email: 'sara@test.com', ver: 0 });
    expect(payload).not.toHaveProperty('role'); // role is always read from the database
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await expect(auth.login('sara@test.com', 'wrong')).rejects.toThrow(new UnauthorizedException('Wrong email or password'));
    await expect(auth.login('nobody@test.com', 'password1')).rejects.toThrow('Wrong email or password');
  });

  it('puts the current token version in new tokens', async () => {
    const u = (await users.findAll())[0];
    await users.setPassword(u.id, 'password2');
    const { accessToken } = await auth.login('sara@test.com', 'password2');
    expect(moduleRef.get(JwtService).verify(accessToken).ver).toBe(1);
  });

  it('returns the profile for /auth/me', async () => {
    const u = (await users.findAll())[0];
    expect(await auth.me(u.id)).toEqual({ email: 'sara@test.com', name: 'Sara', role: Role.Admin });
  });
});
