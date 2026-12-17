import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { ContentStoreService } from '../content-store/content-store.service';
import { EMPTY_HOME, HomeContentDto } from './dto/home-content.dto';
import { HomeContentService } from './home-content.service';

describe('HomeContentService', () => {
  let moduleRef: TestingModule;
  let service: HomeContentService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [HomeContentService, ContentStoreService] });
    service = moduleRef.get(HomeContentService);
  });
  afterEach(() => moduleRef.close());

  it('returns an empty document before anything is saved', async () => {
    expect(await service.get()).toEqual(EMPTY_HOME);
  });

  it('saves and returns the whole document', async () => {
    const home: HomeContentDto = {
      ...EMPTY_HOME,
      heroText: 'Stories in light',
      aboutParagraphs: ['One', 'Two'],
      highlights: [{ icon: 'movie', title: 'Film', body: 'We film' }],
    };
    await service.update(home);
    expect(await service.get()).toEqual(home);
  });
});
