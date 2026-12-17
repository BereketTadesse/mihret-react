import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { ServicesService } from './services.service';

describe('ServicesService', () => {
  let moduleRef: TestingModule;
  let service: ServicesService;
  const data = { icon: 'movie', title: 'Filming', body: 'We film.', img: '/a.png' };

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [ServicesService] });
    service = moduleRef.get(ServicesService);
  });
  afterEach(() => moduleRef.close());

  it('adds, lists, edits and deletes', async () => {
    const created = await service.create(data);
    expect(created).toMatchObject({ ...data, order: 0 });
    expect(await service.findAll()).toHaveLength(1);

    const edited = await service.update(created.id, { title: 'Changed' });
    expect(edited.title).toBe('Changed');

    await service.remove(created.id);
    expect(await service.findAll()).toHaveLength(0);
  });

  it('keeps the order the admin drags them into', async () => {
    const a = await service.create(data);
    const b = await service.create(data);
    await service.reorder([b.id, a.id]);
    expect((await service.findAll()).map((x) => x.id)).toEqual([b.id, a.id]);
  });
});
