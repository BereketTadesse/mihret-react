import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { TeamService } from './team.service';

describe('TeamService', () => {
  let moduleRef: TestingModule;
  let service: TeamService;
  const data = { name: 'Abel', role: 'Director', focus: '', experience: '5 years', highlights: '', photo: '', accent: 'Visual Direction' };

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [TeamService] });
    service = moduleRef.get(TeamService);
  });
  afterEach(() => moduleRef.close());

  it('adds, lists, edits and deletes', async () => {
    const created = await service.create(data);
    expect(created).toMatchObject({ ...data, order: 0 });
    expect(await service.findAll()).toHaveLength(1);

    const edited = await service.update(created.id, { name: 'Changed' });
    expect(edited.name).toBe('Changed');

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
