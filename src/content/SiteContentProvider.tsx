import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { api } from './api';
import { buildSeed } from './seed';
import { SiteContentContext, toSiteContent, type SiteContent } from './siteContent';
import { contentEvents } from './utils';

async function fetchSiteContent(): Promise<SiteContent> {
  const [categories, projects, services, team, clients, home, site] = await Promise.all([
    api.categories.list(),
    api.projects.list(),
    api.services.list(),
    api.team.list(),
    api.clients.list(),
    api.home.get(),
    api.site.get(),
  ]);
  return toSiteContent({ categories, projects, services, team, clients, home, site });
}

export default function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchSiteContent()
        .catch(() => toSiteContent(buildSeed())) // API down: show the bundled content
        .then((c) => alive && setContent(c));
    load();
    contentEvents.addEventListener('change', load);
    return () => {
      alive = false;
      contentEvents.removeEventListener('change', load);
    };
  }, []);

  if (!content) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <motion.span
          className="font-headline text-4xl font-black uppercase tracking-[-0.04em] text-on-surface"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.4, 1] }}
          transition={{ delay: 0.25, duration: 1.6, repeat: Infinity }}
        >
          MIHRET<span className="text-primary">.</span>
        </motion.span>
      </div>
    );
  }

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}
