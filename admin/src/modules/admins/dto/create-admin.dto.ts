import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Role, ROLES } from '../../../common/constants/roles';

export class CreateAdminDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(120)
  name: string;

  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(190)
  email: string;

  /** First password. The new admin should change it in Settings. */
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72)
  password: string;

  /** Defaults to admin. */
  @IsOptional()
  @IsIn(ROLES, { message: `Role must be one of: ${ROLES.join(', ')}` })
  role?: Role;
}
