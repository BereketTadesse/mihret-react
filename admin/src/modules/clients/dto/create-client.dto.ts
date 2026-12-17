import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class CreateClientDto {
  @IsOptional() @IsString() @MaxLength(120) id?: string;
  @IsString() @IsNotEmpty({ message: 'Name is required' }) @MaxLength(160) name: string;
  @IsSafeUrl() @MaxLength(500) logo: string;
}
