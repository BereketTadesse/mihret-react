import { NotFoundException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { ClientsService } from '../../modules/clients/clients.service';
import { createTestModule } from '../../testing/test-db';

/* The shared CRUD + ordering logic, exercised through the simplest real
   collection (clients) against an in-memory database. */
describe('CollectionService (shared CRUD and ordering)', () => {
  let moduleRef: TestingModule;
  let service: ClientsService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [ClientsService] });
    service = moduleRef.get(ClientsService);
  });
  afterEach(() => moduleRef.close());

  it('creates the first record in an empty table with order 0 and a generated id', async () => {
    const client = await service.create({ name: 'A', logo: '' });
    expect(client.order).toBe(0);
    expect(client.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('appends new records at the end', async () => {
    await service.create({ name: 'A', logo: '' });
    const b = await service.create({ name: 'B', logo: '' });
    expect(b.order).toBe(1);
  });

  it('keeps a client-supplied id', async () => {
    expect((await service.create({ id: 'client-1', name: 'A', logo: '' })).id).toBe('client-1');
  });

  it('lists records sorted by order', async () => {
    const a = await service.create({ name: 'A', logo: '' });
    const b = await service.create({ name: 'B', logo: '' });
    await service.reorder([b.id, a.id]);
    expect((await service.findAll()).map((c) => c.name)).toEqual(['B', 'A']);
  });

  it('throws 404 for an unknown id', async () => {
    await expect(service.findOne('nope')).rejects.toThrow(NotFoundException);
    await expect(service.update('nope', { name: 'x' })).rejects.toThrow(NotFoundException);
    await expect(service.remove('nope')).rejects.toThrow(NotFoundException);
  });

  it('updates fields but never the id', async () => {
    const a = await service.create({ name: 'A', logo: '' });
    const updated = await service.update(a.id, { id: 'hijack', name: 'A2' } as never);
    expect(updated).toMatchObject({ id: a.id, name: 'A2' });
    await expect(service.findOne('hijack')).rejects.toThrow(NotFoundException);
  });

  it('removes a record', async () => {
    const a = await service.create({ name: 'A', logo: '' });
    await service.remove(a.id);
    expect(await service.findAll()).toHaveLength(0);
  });

  it('refuses to reorder with ids that do not exist', async () => {
    const a = await service.create({ name: 'A', logo: '' });
    await expect(service.reorder([a.id, 'ghost'])).rejects.toThrow(NotFoundException);
  });
});
