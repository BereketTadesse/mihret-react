import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';
import { ICON_CHOICES } from '../../../common/constants/choices';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

export class HomeHighlightDto {
  @IsIn(ICON_CHOICES, { message: 'Pick an icon from the list' }) icon: string;
  @IsString() @MaxLength(160) title: string;
  @IsString() @MaxLength(1000) body: string;
}

export class HomeContentDto {
  @IsSafeUrl() @MaxLength(1000) heroImage: string;
  @IsString() @MaxLength(1000) heroText: string;

  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(3000, { each: true })
  aboutParagraphs: string[];

  @IsString() @MaxLength(40) established: string;
  @IsString() @MaxLength(160) location: string;

  /** Just the video id (e.g. "dQw4w9WgXcQ"), not the full link. */
  @Matches(/^[A-Za-z0-9_-]{0,20}$/, { message: 'Showreel needs the YouTube video id (the part after v=), not the full link' })
  showreelYoutubeId: string;

  @IsSafeUrl() @MaxLength(1000) showreelImage: string;

  @IsArray()
  @ArrayMaxSize(3)
  @ValidateNested({ each: true })
  @Type(() => HomeHighlightDto)
  highlights: HomeHighlightDto[];

  @IsArray()
  @ArrayMaxSize(3)
  @IsSafeUrl({}, { each: true })
  @MaxLength(1000, { each: true })
  btsImages: string[];
}

export const EMPTY_HOME: HomeContentDto = {
  heroImage: '',
  heroText: '',
  aboutParagraphs: [],
  established: '',
  location: '',
  showreelYoutubeId: '',
  showreelImage: '',
  highlights: [],
  btsImages: [],
};
