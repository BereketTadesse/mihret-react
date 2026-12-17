import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { categoryData, createTestModule, projectData } from '../../testing/test-db';
import { Category } from '../categories/category.entity';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let moduleRef: TestingModule;
  let service: ProjectsService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [ProjectsService] });
    service = moduleRef.get(ProjectsService);
    const categories = moduleRef.get<Repository<Category>>(getRepositoryToken(Category));
    await categories.save([categoryData({ id: 'events', order: 0 }), categoryData({ id: 'portrait', order: 1 })] as Category[]);
  });
  afterEach(() => moduleRef.close());

  const create = (over = {}) => service.createProject(projectData(over) as never);

  it('creates a project in an existing category', async () => {
    const p = await create();
    expect(p).toMatchObject({ categoryId: 'events', slug: 'wedding', order: 0 });
  });

  it('refuses an unknown category with 400', async () => {
    await expect(create({ categoryId: 'nope' })).rejects.toThrow(BadRequestException);
  });

  it('refuses a duplicate slug in the same category with 409', async () => {
    await create();
    await expect(create()).rejects.toThrow(ConflictException);
  });

  it('allows the same slug in another category', async () => {
    await create();
    await expect(create({ categoryId: 'portrait' })).resolves.toMatchObject({ categoryId: 'portrait' });
  });

  it('numbers the order per category', async () => {
    await create({ slug: 'a' });
    await create({ slug: 'b' });
    const other = await create({ slug: 'c', categoryId: 'portrait' });
    expect(other.order).toBe(0);
  });

  it('hides drafts from visitors but shows them to admins', async () => {
    const draft = await create({ slug: 'draft', published: false });
    await create({ slug: 'live' });
    expect((await service.list(false)).map((p) => p.slug)).toEqual(['live']);
    expect(await service.list(true)).toHaveLength(2);
    await expect(service.get(draft.id, false)).rejects.toThrow(NotFoundException);
    await expect(service.get(draft.id, true)).resolves.toMatchObject({ slug: 'draft' });
  });

  it('refuses an update that would clash with another slug', async () => {
    await create({ slug: 'a' });
    const b = await create({ slug: 'b' });
    await expect(service.updateProject(b.id, { slug: 'a' })).rejects.toThrow(ConflictException);
  });

  it('allows saving a project with its own unchanged slug', async () => {
    const a = await create({ slug: 'a' });
    await expect(service.updateProject(a.id, { slug: 'a', title: 'New' })).resolves.toMatchObject({ title: 'New' });
  });

  it('refuses moving a project to an unknown category', async () => {
    const a = await create();
    await expect(service.updateProject(a.id, { categoryId: 'nope' })).rejects.toThrow(BadRequestException);
  });

  it('refuses reordering projects from two categories at once', async () => {
    const a = await create({ slug: 'a' });
    const b = await create({ slug: 'b', categoryId: 'portrait' });
    await expect(service.reorder([a.id, b.id])).rejects.toThrow('within one category');
  });

  it('reorders within one category', async () => {
    const a = await create({ slug: 'a' });
    const b = await create({ slug: 'b' });
    await service.reorder([b.id, a.id]);
    expect((await service.list(true)).map((p) => p.slug)).toEqual(['b', 'a']);
  });
});
