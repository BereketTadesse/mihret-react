import { TestingModule } from '@nestjs/testing';
import { createTestModule } from '../../testing/test-db';
import { MessagesService } from './messages.service';

describe('MessagesService', () => {
  let moduleRef: TestingModule;
  let service: MessagesService;
  const form = { name: ' Abel ', email: 'abel@test.com ', message: ' Hello ' };

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [MessagesService] });
    service = moduleRef.get(MessagesService);
  });
  afterEach(() => moduleRef.close());

  it('stores a submission with server-set createdAt and read=false, trimmed', async () => {
    const before = Date.now();
    const m = await service.submit({ ...form, createdAt: '2000-01-01', read: true });
    expect(m).toMatchObject({ name: 'Abel', email: 'abel@test.com', message: 'Hello', read: false, order: 0 });
    expect(Date.parse(m.createdAt)).toBeGreaterThanOrEqual(before - 1000);
  });

  it('puts the newest message first', async () => {
    const first = await service.submit({ ...form, name: 'First' });
    await service.submit({ ...form, name: 'Second' });
    const list = await service.findAll();
    expect(list.map((m) => m.name)).toEqual(['Second', 'First']);
    expect(list.find((m) => m.id === first.id)!.order).toBe(1);
  });

  it('pretends to accept honeypot spam but stores nothing', async () => {
    const res = await service.submit({ ...form, website: 'http://spam' });
    expect(res.id).toBeDefined();
    expect(await service.findAll()).toHaveLength(0);
  });

  it('counts unread messages and marks them read', async () => {
    const m = await service.submit(form);
    await service.submit(form);
    expect(await service.countUnread()).toBe(2);
    await service.update(m.id, { read: true });
    expect(await service.countUnread()).toBe(1);
  });
});
