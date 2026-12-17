import { Injectable } from '@nestjs/common';
import { CONTENT_KEYS, ContentStoreService } from '../content-store/content-store.service';
import { EMPTY_SITE, SiteSettingsDto } from './dto/site-settings.dto';

@Injectable()
export class ContactService {
  constructor(private readonly store: ContentStoreService) {}

  get() {
    return this.store.get<SiteSettingsDto>(CONTENT_KEYS.site, EMPTY_SITE);
  }

  update(dto: SiteSettingsDto) {
    return this.store.set(CONTENT_KEYS.site, dto);
  }
}
