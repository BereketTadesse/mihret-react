import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { UsersService } from '../../modules/users/users.service';
import { AuthUser } from '../decorators/current-user.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

export interface TokenPayload {
  sub: string;
  email: string;
  /** Must equal the user's tokenVersion. Bumped on password change to log out old sessions. */
  ver: number;
}

/**
 * Authentication, global (runs before RolesGuard).
 * Every route needs a valid token unless marked @Public(). The token is
 * checked against the database each time, so deleted admins and tokens issued
 * before a password change stop working at once, and role changes apply
 * immediately. On public routes a valid token is still read (so GET /projects
 * can include drafts for admins); an invalid one is treated as a visitor.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [ctx.getHandler(), ctx.getClass()]);
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const token = this.extractToken(req);

    if (token) {
      const user = await this.authenticate(token);
      if (user) {
        req.user = user;
        return true;
      }
      if (!isPublic) throw new UnauthorizedException('Your session has expired. Please log in again.');
    }
    if (isPublic) return true;
    throw new UnauthorizedException('Please log in.');
  }

  private async authenticate(token: string): Promise<AuthUser | null> {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(token);
    } catch {
      return null;
    }
    const user = await this.users.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.ver) return null;
    return { sub: user.id, email: user.email, role: user.role };
  }

  private extractToken(req: Request): string | undefined {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
