import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../constants/roles';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';

const jwt = new JwtService({ secret: 'test-secret' });
const dbUser = { id: 'u1', email: 'a@test.com', role: Role.Admin, tokenVersion: 2 };

function setup(user: typeof dbUser | null = dbUser) {
  const users = { findById: jest.fn().mockResolvedValue(user) };
  return { guard: new JwtAuthGuard(jwt, users as never, new Reflector()), users };
}

function context(authorization?: string, isPublic = false) {
  const handler = () => undefined;
  if (isPublic) Reflect.defineMetadata(IS_PUBLIC_KEY, true, handler);
  const req: Record<string, unknown> = { headers: authorization ? { authorization } : {} };
  const ctx = {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

const token = (payload: object) => `Bearer ${jwt.sign(payload)}`;

describe('JwtAuthGuard', () => {
  it('refuses a protected route without a token', async () => {
    const { guard } = setup();
    await expect(guard.canActivate(context().ctx)).rejects.toThrow('Please log in.');
  });

  it('lets visitors through on @Public routes', async () => {
    const { guard } = setup();
    const { ctx, req } = context(undefined, true);
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(req.user).toBeUndefined();
  });

  it('accepts a valid token and sets req.user with the role from the database', async () => {
    const { guard, users } = setup();
    const { ctx, req } = context(token({ sub: 'u1', email: 'a@test.com', ver: 2 }));
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(users.findById).toHaveBeenCalledWith('u1');
    expect(req.user).toEqual({ sub: 'u1', email: 'a@test.com', role: Role.Admin });
  });

  it('rejects a token issued before a password change (old version)', async () => {
    const { guard } = setup();
    await expect(guard.canActivate(context(token({ sub: 'u1', email: 'a@test.com', ver: 1 })).ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects the token of a deleted admin', async () => {
    const { guard } = setup(null);
    await expect(guard.canActivate(context(token({ sub: 'u1', ver: 2 })).ctx)).rejects.toThrow('Your session has expired');
  });

  it('rejects a token signed with another secret', async () => {
    const { guard } = setup();
    const forged = new JwtService({ secret: 'other' }).sign({ sub: 'u1', ver: 2 });
    await expect(guard.canActivate(context(`Bearer ${forged}`).ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('treats a bad token on a @Public route as a visitor instead of failing', async () => {
    const { guard } = setup();
    const { ctx, req } = context('Bearer garbage', true);
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(req.user).toBeUndefined();
  });

  it('ignores non-Bearer authorization headers', async () => {
    const { guard } = setup();
    await expect(guard.canActivate(context('Basic abc').ctx)).rejects.toThrow('Please log in.');
  });
});
