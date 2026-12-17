import { createContext, useContext } from 'react';
import type { Category } from '../data/projects';
import type { ClientRecord, HomeContent, ServiceRecord, SiteSettings, TeamMemberRecord } from './types';
import type { SeedData } from './seed';
import { byOrder } from './utils';

export interface SiteContent {
  categories: Category[];
  services: ServiceRecord[];
  team: TeamMemberRecord[];
  clients: ClientRecord[];
  home: HomeContent;
  site: SiteSettings;
}

/** Turn flat API records into the nested shape the public pages render. */
export function toSiteContent(d: Omit<SeedData, 'messages'>): SiteContent {
  const projects = d.projects.filter((p) => p.published).sort(byOrder);
  return {
    categories: [...d.categories].sort(byOrder).map((c) => ({
      ...c,
      projects: projects
        .filter((p) => p.categoryId === c.id)
        .map((p) => ({ ...p, fullDescription: p.fullDescription || undefined })),
    })),
    services: [...d.services].sort(byOrder),
    team: [...d.team].sort(byOrder),
    clients: [...d.clients].sort(byOrder),
    home: d.home,
    site: d.site,
  };
}

export const SiteContentContext = createContext<SiteContent | null>(null);

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}
