import { TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { categoryData, createTestModule, projectData } from '../../testing/test-db';
import { Category } from '../categories/category.entity';
import { MessagesService } from '../messages/messages.service';
import { Project } from '../projects/project.entity';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let moduleRef: TestingModule;
  let service: DashboardService;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [DashboardService, MessagesService] });
    service = moduleRef.get(DashboardService);
  });
  afterEach(() => moduleRef.close());

  it('returns zeros for an empty site', async () => {
    expect(await service.stats()).toMatchObject({
      projects: { total: 0, published: 0, drafts: 0, featured: 0 },
      categories: 0,
      messages: { total: 0, unread: 0 },
      recentMessages: [],
    });
  });

  it('counts projects, drafts, featured, and unread messages; lists the 5 newest messages', async () => {
    await moduleRef.get<Repository<Category>>(getRepositoryToken(Category)).save(categoryData({ id: 'events' }) as Category);
    await moduleRef.get<Repository<Project>>(getRepositoryToken(Project)).save([
      projectData({ id: '1', slug: 'a', featured: true }),
      projectData({ id: '2', slug: 'b', published: false }),
      projectData({ id: '3', slug: 'c' }),
    ] as Project[]);
    const messages = moduleRef.get(MessagesService);
    for (let i = 0; i < 6; i++) await messages.submit({ name: `M${i}`, email: 'a@test.com', message: 'hi' });

    const stats = await service.stats();
    expect(stats.projects).toEqual({ total: 3, published: 2, drafts: 1, featured: 1 });
    expect(stats.categories).toBe(1);
    expect(stats.messages).toEqual({ total: 6, unread: 6 });
    expect(stats.recentMessages).toHaveLength(5);
  });
});
