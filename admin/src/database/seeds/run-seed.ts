/* Loads seed.json (the site's current content) into the database.
     npm run seed            fill an empty database
     npm run seed -- --force wipe content tables first (admin accounts are kept) */
import 'reflect-metadata';
import { config as loadEnv } from 'dotenv';
import { DataSource, EntityTarget, ObjectLiteral } from 'typeorm';
import { Category } from '../../modules/categories/category.entity';
import { Client } from '../../modules/clients/client.entity';
import { ContentEntry } from '../../modules/content-store/content-entry.entity';
import { CONTENT_KEYS } from '../../modules/content-store/content-store.service';
import { Message } from '../../modules/messages/message.entity';
import { Project } from '../../modules/projects/project.entity';
import { Service } from '../../modules/services/service.entity';
import { TeamMember } from '../../modules/team/team-member.entity';
import { buildDataSourceOptions } from '../data-source-options';
import seed from './seed.json';

async function run() {
  loadEnv();
  const force = process.argv.includes('--force');
  const ds = await new DataSource(buildDataSourceOptions()).initialize();

  const tables: [EntityTarget<ObjectLiteral>, ObjectLiteral[]][] = [
    [Category, seed.categories],
    [Project, seed.projects],
    [Service, seed.services],
    [TeamMember, seed.team],
    [Client, seed.clients],
    [Message, seed.messages],
  ];

  await ds.transaction(async (em) => {
    if (!force && (await em.count(Category)) > 0) {
      throw new Error('The database already has content. Run with --force to replace it.');
    }
    for (const [entity] of [...tables].reverse()) await em.clear(entity);
    await em.clear(ContentEntry);

    for (const [entity, rows] of tables) {
      if (rows.length) await em.save(entity, rows);
      console.log(`  ${String((entity as { name?: string }).name).padEnd(12)} ${rows.length}`);
    }
    await em.save(ContentEntry, [
      { key: CONTENT_KEYS.home, data: seed.home },
      { key: CONTENT_KEYS.site, data: seed.site },
    ]);
    console.log('  Home page + site settings');
  });

  await ds.destroy();
  console.log('Seed complete.');
}

run().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
