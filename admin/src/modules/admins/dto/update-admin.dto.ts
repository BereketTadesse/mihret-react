import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateAdminDto } from './create-admin.dto';

/** Name, email and role. Passwords go through PUT /admins/:id/password. */
export class UpdateAdminDto extends PartialType(OmitType(CreateAdminDto, ['password'] as const)) {}
