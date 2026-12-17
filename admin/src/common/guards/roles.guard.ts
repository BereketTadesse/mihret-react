import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../constants/roles';
import { AuthUser } from '../decorators/current-user.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';

const DENIED: Partial<Record<string, string>> = {
  DELETE: 'Only the super admin can delete. Ask them to remove it.',
};

/**
 * Authorization, global (runs after JwtAuthGuard).
 * Routes marked @Roles(...) are only open to those roles.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!roles?.length) return true;
    const req = ctx.switchToHttp().getRequest<{ user?: AuthUser; method: string }>();
    if (req.user && roles.includes(req.user.role)) return true;
    throw new ForbiddenException(DENIED[req.method] ?? 'Only the super admin can do this.');
  }
}
