import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsEmail, IsString, MaxLength, ValidateIf, ValidateNested } from 'class-validator';
import { IsSafeUrl } from '../../../common/validators/is-safe-url';

/** Full https:// link or empty. These become clickable links on the site. */
const SocialLink = () => applyDecorators(IsSafeUrl({ allowRelative: false }), MaxLength(2000));

export class SocialLinksDto {
  @SocialLink() youtube: string;
  @SocialLink() tiktok: string;
  @SocialLink() facebook: string;
  @SocialLink() instagram: string;
  @SocialLink() telegram: string;
}

export class SiteSettingsDto {
  @IsString() @MaxLength(60) phone: string;

  @ValidateIf((o) => o.email !== '')
  @IsEmail({}, { message: 'Public email is not a valid email address' })
  @MaxLength(190)
  email: string;

  @IsString() @MaxLength(255) address: string;

  @ValidateIf((o) => o.formRecipientEmail !== '')
  @IsEmail({}, { message: 'Form recipient email is not a valid email address' })
  @MaxLength(190)
  formRecipientEmail: string;

  @IsString() @MaxLength(500) footerTagline: string;

  @ValidateNested()
  @Type(() => SocialLinksDto)
  social: SocialLinksDto;
}

export const EMPTY_SITE: SiteSettingsDto = {
  phone: '',
  email: '',
  address: '',
  formRecipientEmail: '',
  footerTagline: '',
  social: { youtube: '', tiktok: '', facebook: '', instagram: '', telegram: '' },
};
