import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../constants/roles';
import { RolesGuard } from './roles.guard';

const context = (user: { role: Role } | undefined, method = 'GET', roles?: Role[]) => {
  const handler = () => undefined;
  if (roles) Reflect.defineMetadata('roles', roles, handler);
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user, method }) }),
  } as unknown as ExecutionContext;
};

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('allows any logged-in admin when the route has no @Roles', () => {
    expect(guard.canActivate(context({ role: Role.Admin }))).toBe(true);
  });

  it('allows a super admin on a super-admin route', () => {
    expect(guard.canActivate(context({ role: Role.SuperAdmin }, 'DELETE', [Role.SuperAdmin]))).toBe(true);
  });

  it('refuses an admin on a super-admin DELETE with the delete message', () => {
    expect(() => guard.canActivate(context({ role: Role.Admin }, 'DELETE', [Role.SuperAdmin]))).toThrow(
      new ForbiddenException('Only the super admin can delete. Ask them to remove it.'),
    );
  });

  it('refuses an admin on other super-admin routes with the general message', () => {
    expect(() => guard.canActivate(context({ role: Role.Admin }, 'GET', [Role.SuperAdmin]))).toThrow(
      'Only the super admin can do this.',
    );
  });

  it('refuses when there is no user at all', () => {
    expect(() => guard.canActivate(context(undefined, 'GET', [Role.SuperAdmin]))).toThrow(ForbiddenException);
  });
});
