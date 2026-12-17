import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { ContentStoreService } from '../content-store/content-store.service';
import { ContactService } from './contact.service';
import { EMPTY_SITE } from './dto/site-settings.dto';

describe('ContactService', () => {
  let moduleRef: TestingModule;
  let service: ContactService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [ContactService, ContentStoreService] });
    service = moduleRef.get(ContactService);
  });
  afterEach(() => moduleRef.close());

  it('returns empty settings before anything is saved', async () => {
    expect(await service.get()).toEqual(EMPTY_SITE);
  });

  it('saves and returns contact and social settings', async () => {
    const site = { ...EMPTY_SITE, phone: '+251 900 000 000', social: { ...EMPTY_SITE.social, telegram: 'https://t.me/mihret' } };
    await service.update(site);
    expect(await service.get()).toEqual(site);
  });
});
