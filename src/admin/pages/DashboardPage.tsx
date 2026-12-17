import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../content/api';
import { useAuth } from '../auth/authContext';
import { useCollection } from '../hooks';
import { formatDate } from '../format';
import { Button, Card, Icon, PageHeader, Spinner } from '../components/ui';

function Stat({ to, icon, label, value, loading, note }: { to: string; icon: string; label: string; value: number; loading: boolean; note?: string }) {
  return (
    <Link to={to} className="group">
      <Card className="relative h-full overflow-hidden p-5 transition-colors group-hover:border-primary/40">
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100 md:opacity-60" />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">{label}</p>
            <p className="mt-2 font-headline text-4xl font-black tracking-tight text-on-surface">
              {loading ? <Spinner small /> : value}
            </p>
            {note && <p className="mt-1 text-xs text-on-surface-variant">{note}</p>}
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
            <Icon name={icon} />
          </div>
        </div>
      </Card>
    </Link>
  );
}

const SHORTCUTS = [
  { to: '/admin/home', icon: 'home', label: 'Edit home page' },
  { to: '/admin/team', icon: 'person_add', label: 'Update team' },
  { to: '/admin/clients', icon: 'handshake', label: 'Add a client logo' },
  { to: '/admin/contact', icon: 'call', label: 'Change contact info' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const projects = useCollection(api.projects);
  const categories = useCollection(api.categories);
  const team = useCollection(api.team);
  const clients = useCollection(api.clients);
  const messages = useCollection(api.messages);

  const unread = messages.items.filter((m) => !m.read);
  const drafts = projects.items.filter((p) => !p.published).length;
  const featured = projects.items.filter((p) => p.featured && p.published).length;
  const recent = [...messages.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader
        eyebrow={greeting}
        title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Manage everything that appears on mihretmultimedia.com."
        actions={
          <Button icon="add" onClick={() => navigate('/admin/projects/new')}>
            Add project
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat to="/admin/projects" icon="movie" label="Projects" value={projects.items.length} loading={projects.loading} note={`${featured} featured · ${drafts} drafts`} />
        <Stat to="/admin/categories" icon="category" label="Categories" value={categories.items.length} loading={categories.loading} />
        <Stat to="/admin/team" icon="groups" label="Team" value={team.items.length} loading={team.loading} />
        <Stat to="/admin/clients" icon="handshake" label="Clients" value={clients.items.length} loading={clients.loading} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold uppercase tracking-tight">
              Latest messages
              {unread.length > 0 && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle text-[10px] text-on-primary">{unread.length} new</span>}
            </h2>
            <Link to="/admin/messages" className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary hover:underline">
              View all
            </Link>
          </div>
          {messages.loading ? (
            <div className="py-10 text-center"><Spinner /></div>
          ) : recent.length === 0 ? (
            <p className="py-10 text-center text-sm text-on-surface-variant">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/15">
              {recent.map((m) => (
                <li key={m.id}>
                  <Link to="/admin/messages" className="flex items-center gap-3 py-3 hover:text-primary">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${m.read ? 'bg-outline-variant/40' : 'bg-primary'}`} />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm ${m.read ? 'font-medium' : 'font-bold'}`}>{m.name}</p>
                      <p className="truncate text-xs text-on-surface-variant">{m.message}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-on-surface-variant">{formatDate(m.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 md:p-6">
          <h2 className="mb-4 font-headline text-lg font-bold uppercase tracking-tight">Quick actions</h2>
          <div className="space-y-2">
            {SHORTCUTS.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="flex items-center gap-3 rounded-xl border border-outline-variant/20 px-4 py-3 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Icon name={s.icon} className="text-[20px] text-primary" />
                <span className="flex-1">{s.label}</span>
                <Icon name="chevron_right" className="text-on-surface-variant" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
