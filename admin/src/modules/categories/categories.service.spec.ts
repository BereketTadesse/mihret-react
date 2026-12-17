import { ConflictException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { categoryData, createTestModule, projectData } from '../../testing/test-db';
import { Project } from '../projects/project.entity';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let moduleRef: TestingModule;
  let service: CategoriesService;
  let projects: Repository<Project>;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [CategoriesService] });
    service = moduleRef.get(CategoriesService);
    projects = moduleRef.get(getRepositoryToken(Project));
  });
  afterEach(() => moduleRef.close());

  it('builds the id (URL slug) from the label when none is given', async () => {
    const c = await service.createCategory(categoryData({ label: 'Music Videos & Ads' }) as never);
    expect(c.id).toBe('music-videos-ads');
  });

  it('keeps an explicit id', async () => {
    expect((await service.createCategory(categoryData({ id: 'events' }) as never)).id).toBe('events');
  });

  it('refuses a duplicate id with 409', async () => {
    await service.createCategory(categoryData({ id: 'events' }) as never);
    await expect(service.createCategory(categoryData({ id: 'events' }) as never)).rejects.toThrow(ConflictException);
  });

  it('refuses a label that gives no usable id', async () => {
    await expect(service.createCategory(categoryData({ label: 'ሰላም' }) as never)).rejects.toThrow('Could not build an id');
  });

  it('refuses to delete a category that still has projects, with the count', async () => {
    await service.createCategory(categoryData({ id: 'events' }) as never);
    await projects.save([projectData({ id: 'p1', slug: 'a' }), projectData({ id: 'p2', slug: 'b' })] as Project[]);
    await expect(service.remove('events')).rejects.toThrow('still has 2 projects');
  });

  it('deletes an empty category', async () => {
    await service.createCategory(categoryData({ id: 'events' }) as never);
    await service.remove('events');
    expect(await service.findAll()).toEqual([]);
  });
});
