import { SetMetadata } from '@nestjs/common';
import { Role } from '../constants/roles';

export const ROLES_KEY = 'roles';
/** Limits a route (or a whole controller) to the given roles. Without it, any logged-in admin may call it. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
