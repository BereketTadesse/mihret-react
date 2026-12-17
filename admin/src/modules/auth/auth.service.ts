import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { TokenPayload } from '../../common/guards/jwt-auth.guard';
import { toPublicUser, User } from '../users/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.users.findByEmailWithPassword(email);
    // Check a dummy hash for unknown emails so response time does not reveal which emails exist.
    const ok = user ? await this.users.verifyPassword(user, password) : await this.users.verifyDummyPassword(password);
    if (!user || !ok) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return { accessToken: await this.issueToken(user), user: toPublicUser(user) };
  }

  /** The role is not put in the token: the guard reads it from the database each request. */
  issueToken(user: User) {
    const payload: TokenPayload = { sub: user.id, email: user.email, ver: user.tokenVersion };
    return this.jwt.signAsync(payload);
  }

  async me(userId: string) {
    return toPublicUser(await this.users.findByIdOrFail(userId));
  }
}
