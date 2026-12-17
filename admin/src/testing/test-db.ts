/* Test helpers: a Nest testing module backed by a fresh in-memory SQLite
   database, so service tests run real queries without touching MySQL. */
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { ModuleMetadata } from '@nestjs/common';
import { Category } from '../modules/categories/category.entity';
import { Client } from '../modules/clients/client.entity';
import { ContentEntry } from '../modules/content-store/content-entry.entity';
import { Message } from '../modules/messages/message.entity';
import { Project } from '../modules/projects/project.entity';
import { Service } from '../modules/services/service.entity';
import { TeamMember } from '../modules/team/team-member.entity';
import { User } from '../modules/users/user.entity';

export const ALL_ENTITIES = [Category, Client, ContentEntry, Message, Project, Service, TeamMember, User];

export const TEST_CONFIG = {
  publicUrl: 'http://api.test',
  jwt: { secret: 'test-secret', expiresIn: '1h' },
  admin: { email: 'boss@test.com', password: 'boss-password', name: 'Boss' },
  uploads: { dir: 'uploads', maxBytes: 1024 * 1024 },
};

/** Compiles a testing module with an empty in-memory database plus the given providers. */
export function createTestModule(metadata: ModuleMetadata, config: Partial<typeof TEST_CONFIG> = {}): Promise<TestingModule> {
  return Test.createTestingModule({
    ...metadata,
    imports: [
      ConfigModule.forRoot({ ignoreEnvFile: true, load: [() => ({ ...TEST_CONFIG, ...config })] }),
      TypeOrmModule.forRoot({ type: 'better-sqlite3', database: ':memory:', entities: ALL_ENTITIES, synchronize: true }),
      TypeOrmModule.forFeature(ALL_ENTITIES),
      ...(metadata.imports ?? []),
    ],
  }).compile();
}

/* ── Fixtures: minimal valid records ── */

export const categoryData = (over: Partial<Category> = {}): Partial<Category> => ({
  label: 'Events',
  icon: 'event',
  accent: 'from-amber-600 to-orange-700',
  tagline: '',
  serviceImage: '',
  serviceDescription: '',
  ...over,
});

export const projectData = (over: Partial<Project> = {}): Partial<Project> => ({
  categoryId: 'events',
  slug: 'wedding',
  title: 'Wedding',
  type: '',
  client: '',
  crew: '',
  description: '',
  fullDescription: '',
  images: [],
  featured: false,
  published: true,
  year: '',
  location: '',
  ...over,
});
