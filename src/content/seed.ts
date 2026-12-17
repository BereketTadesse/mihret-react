/* ── Seed data ───────────────────────────────────────────────────────
   Converts the bundled content in src/data into API-shaped records.
   Used to fill the mock database on first run, and as the public
   site's fallback if the API cannot be reached.
──────────────────────────────────────────────────────────────────── */
import { CATEGORIES } from '../data/projects';
import { SERVICES } from '../data/services';
import { TEAM } from '../data/team';
import { CLIENTS } from '../data/clients';
import { HOME_CONTENT, SITE_SETTINGS } from '../data/site';
import type {
  CategoryRecord,
  ClientRecord,
  HomeContent,
  MessageRecord,
  ProjectRecord,
  ServiceRecord,
  SiteSettings,
  TeamMemberRecord,
} from './types';

export interface SeedData {
  categories: CategoryRecord[];
  projects: ProjectRecord[];
  services: ServiceRecord[];
  team: TeamMemberRecord[];
  clients: ClientRecord[];
  messages: MessageRecord[];
  home: HomeContent;
  site: SiteSettings;
}

export function buildSeed(): SeedData {
  const categories: CategoryRecord[] = CATEGORIES.map((c, i) => ({
    id: c.id,
    order: i,
    label: c.label,
    icon: c.icon,
    accent: c.accent,
    tagline: c.tagline,
    serviceImage: c.serviceImage,
    serviceDescription: c.serviceDescription,
  }));

  const projects: ProjectRecord[] = CATEGORIES.flatMap((c) =>
    c.projects.map((p, i) => ({
      id: `${c.id}-${p.slug}`,
      order: i,
      categoryId: c.id,
      slug: p.slug,
      title: p.title,
      type: p.type,
      client: p.client,
      crew: p.crew,
      description: p.description,
      fullDescription: p.fullDescription ?? '',
      images: [...p.images],
      featured: Boolean(p.featured),
      published: true,
      year: p.year ?? '',
      location: p.location ?? '',
    })),
  );

  return {
    categories,
    projects,
    services: SERVICES.map((s, i) => ({ id: `service-${i + 1}`, order: i, icon: s.icon, title: s.title, body: s.body, img: s.img })),
    team: TEAM.map((m, i) => ({ ...m, id: `member-${i + 1}`, order: i })),
    clients: CLIENTS.map((c, i) => ({ ...c, id: `client-${i + 1}`, order: i })),
    messages: [],
    home: structuredClone(HOME_CONTENT),
    site: structuredClone(SITE_SETTINGS),
  };
}
