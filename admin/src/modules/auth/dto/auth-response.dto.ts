import { Role } from '../../../common/constants/roles';

/** The logged-in admin, as returned by login, /auth/me and /settings/account. */
export class AdminProfileDto {
  /** @example admin@mihret.com */
  email: string;
  /** @example Mihret Admin */
  name: string;
  role: Role;
}

export class LoginResponseDto {
  /** Send as `Authorization: Bearer <accessToken>`. */
  accessToken: string;
  user: AdminProfileDto;
}

export class AccessTokenDto {
  /** Replaces the old token, which no longer works. */
  accessToken: string;
}
