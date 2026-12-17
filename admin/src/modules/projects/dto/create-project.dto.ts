import { ArrayMaxSize, IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { SLUG_PATTERN } from '../../../common/utils/slug';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class CreateProjectDto {
  @IsOptional()
  @Matches(SLUG_PATTERN, { message: 'Project id may only contain lowercase letters, numbers and dashes' })
  @MaxLength(120)
  id?: string;

  @IsString()
  @IsNotEmpty({ message: 'Choose a category' })
  @MaxLength(120)
  categoryId: string;

  @Matches(SLUG_PATTERN, { message: 'Slug may only contain lowercase letters, numbers and dashes' })
  @MaxLength(160)
  slug: string;

  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(200)
  title: string;

  @IsString() @MaxLength(120) type: string;
  @IsString() @MaxLength(200) client: string;
  @IsString() @MaxLength(255) crew: string;
  @IsString() @MaxLength(1000) description: string;
  @IsString() @MaxLength(10000) fullDescription: string;

  @IsArray()
  @ArrayMaxSize(30, { message: 'A project can have at most 30 images' })
  @IsSafeUrl({ allowEmpty: false }, { each: true })
  @MaxLength(1000, { each: true })
  images: string[];

  @IsBoolean() featured: boolean;
  @IsBoolean() published: boolean;
  @IsString() @MaxLength(20) year: string;
  @IsString() @MaxLength(160) location: string;
}
