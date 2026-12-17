import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { ContentStoreService } from './content-store.service';

describe('ContentStoreService', () => {
  let moduleRef: TestingModule;
  let store: ContentStoreService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [ContentStoreService] });
    store = moduleRef.get(ContentStoreService);
  });
  afterEach(() => moduleRef.close());

  it('returns the fallback when nothing is stored', async () => {
    expect(await store.get('home', { empty: true })).toEqual({ empty: true });
  });

  it('stores and returns nested JSON, including Amharic text', async () => {
    const doc = { title: 'ሰላም', list: [1, 2], nested: { ok: true } };
    await store.set('home', doc);
    expect(await store.get('home', null)).toEqual(doc);
  });

  it('overwrites on the second save and keeps keys separate', async () => {
    await store.set('home', { v: 1 });
    await store.set('home', { v: 2 });
    await store.set('site', { v: 'site' });
    expect(await store.get('home', null)).toEqual({ v: 2 });
    expect(await store.get('site', null)).toEqual({ v: 'site' });
  });
});
