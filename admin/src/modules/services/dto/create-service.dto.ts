import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ICON_CHOICES } from '../../../common/constants/choices';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class CreateServiceDto {
  @IsOptional() @IsString() @MaxLength(120) id?: string;
  @IsIn(ICON_CHOICES, { message: 'Pick an icon from the list' }) icon: string;
  @IsString() @IsNotEmpty({ message: 'Title is required' }) @MaxLength(160) title: string;
  @IsString() @MaxLength(2000) body: string;
  @IsSafeUrl() @MaxLength(500) img: string;
}
