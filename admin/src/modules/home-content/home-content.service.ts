import { Injectable } from '@nestjs/common';
import { CONTENT_KEYS, ContentStoreService } from '../content-store/content-store.service';
import { EMPTY_HOME, HomeContentDto } from './dto/home-content.dto';

@Injectable()
export class HomeContentService {
  constructor(private readonly store: ContentStoreService) {}

  get() {
    return this.store.get<HomeContentDto>(CONTENT_KEYS.home, EMPTY_HOME);
  }

  update(dto: HomeContentDto) {
    return this.store.set(CONTENT_KEYS.home, dto);
  }
}
