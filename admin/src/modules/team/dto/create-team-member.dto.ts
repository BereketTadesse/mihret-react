import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class CreateTeamMemberDto {
  @IsOptional() @IsString() @MaxLength(120) id?: string;
  @IsString() @IsNotEmpty({ message: 'Name is required' }) @MaxLength(120) name: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(255) focus: string;
  @IsString() @MaxLength(120) experience: string;
  @IsString() @MaxLength(1000) highlights: string;
  @IsSafeUrl() @MaxLength(500) photo: string;
  /** Short free-text label (e.g. "Visual Direction"), not a colour. */
  @IsString() @MaxLength(120) accent: string;
}
