import { IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ACCENTS, ICON_CHOICES } from '../../../common/constants/choices';
import { SLUG_PATTERN } from '../../../common/utils/slug';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class CreateCategoryDto {
  /** Becomes the URL slug. Generated from the label when left out. */
  @IsOptional()
  @Matches(SLUG_PATTERN, { message: 'Category id may only contain lowercase letters, numbers and dashes' })
  @MaxLength(120)
  id?: string;

  @IsString()
  @IsNotEmpty({ message: 'Label is required' })
  @MaxLength(120)
  label: string;

  @IsIn(ICON_CHOICES, { message: 'Pick an icon from the list' })
  icon: string;

  @IsIn(ACCENTS, { message: 'Pick a colour from the list' })
  accent: string;

  @IsString() @MaxLength(255) tagline: string;

  @IsSafeUrl() @MaxLength(500) serviceImage: string;

  @IsString() @MaxLength(2000) serviceDescription: string;
}
