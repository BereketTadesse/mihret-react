import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../constants/roles';

/** Set by JwtAuthGuard. Role is read fresh from the database on every request. */
export interface AuthUser {
  sub: string;
  email: string;
  role: Role;
}

/** The logged-in admin, or undefined on a public route without a token. */
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser | undefined => ctx.switchToHttp().getRequest().user,
);
