import { useEffect, useState, type MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { api } from '../content/api';
import { contentEvents } from '../content/utils';
import { useAuth } from './auth/authContext';
import { confirmLeave } from './hooks';
import { Icon, IconButton } from './components/ui';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'space_dashboard', end: true },
  { to: '/admin/projects', label: 'Projects', icon: 'movie' },
  { to: '/admin/categories', label: 'Categories', icon: 'category' },
  { to: '/admin/services', label: 'Services', icon: 'design_services' },
  { to: '/admin/team', label: 'Team', icon: 'groups' },
  { to: '/admin/clients', label: 'Clients', icon: 'handshake' },
  { to: '/admin/home', label: 'Home Page', icon: 'home' },
  { to: '/admin/contact', label: 'Contact & Social', icon: 'contact_page' },
  { to: '/admin/messages', label: 'Messages', icon: 'mail' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  { to: '/admin/admins', label: 'Admins', icon: 'admin_panel_settings', superAdminOnly: true },
];

function useUnreadCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () =>
      api.messages
        .list()
        .then((m) => alive && setCount(m.filter((x) => !x.read).length))
        .catch(() => {});
    load();
    contentEvents.addEventListener('change', load);
    return () => {
      alive = false;
      contentEvents.removeEventListener('change', load);
    };
  }, []);
  return count;
}

const guard = (e: MouseEvent) => {
  if (!confirmLeave()) e.preventDefault();
};

function Sidebar({ onNavigate, unread }: { onNavigate?: () => void; unread: number }) {
  const { isSuperAdmin } = useAuth();
  const items = NAV.filter((item) => !item.superAdminOnly || isSuperAdmin);
  return (
    <div className="flex h-full flex-col">
      <Link to="/admin" onClick={onNavigate} className="mb-8 block px-3">
        <span className="font-headline text-3xl font-black uppercase tracking-[-0.04em] text-on-surface">
          MIHRET<span className="text-primary">.</span>
        </span>
        <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Admin Studio</span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={(e) => {
              guard(e);
              if (!e.defaultPrevented) onNavigate?.();
            }}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-[0_10px_24px_rgba(201,75,28,0.25)]'
                  : 'text-on-surface-variant hover:bg-primary/10 hover:text-primary'
              }`
            }
          >
            <Icon name={item.icon} className="text-[20px]" />
            <span className="flex-1">{item.label}</span>
            {item.to === '/admin/messages' && unread > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-on-primary ring-2 ring-background">
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {api.mode === 'mock' && (
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-3 text-[11px] leading-relaxed text-on-surface-variant">
          <span className="mb-1 flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-primary">
            <Icon name="science" className="text-[15px]" /> Demo mode
          </span>
          Changes are saved in this browser only until the backend is connected.
        </div>
      )}
    </div>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const unread = useUnreadCount();

  const current =
    NAV.filter((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to))).pop()?.label ?? 'Admin';

  useEffect(() => {
    document.title = `${current} · Mihret Admin`;
  }, [current]);

  return (
    <div className="min-h-screen bg-background font-body text-on-background selection:bg-primary selection:text-on-primary">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,75,28,0.08),transparent_35%)]" />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-outline-variant/15 bg-surface-container-lowest/80 px-4 py-6 backdrop-blur-xl lg:block">
        <Sidebar unread={unread} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-outline-variant/15 bg-background px-4 py-6 shadow-2xl lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            >
              <Sidebar unread={unread} onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-outline-variant/15 bg-background/80 px-4 py-3 backdrop-blur-xl md:px-8">
          <IconButton icon="menu" label="Open menu" className="lg:hidden" onClick={() => setDrawer(true)} />
          <p className="flex-1 truncate text-[11px] font-bold uppercase tracking-[0.24em] text-on-surface-variant">{current}</p>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-outline-variant/30 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-on-surface-variant transition-colors hover:border-primary/50 hover:text-primary sm:inline-flex"
          >
            <Icon name="open_in_new" className="text-[15px]" /> View site
          </a>
          <ThemeToggle />
          <div className="ml-1 flex items-center gap-2 border-l border-outline-variant/20 pl-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container text-sm font-black text-on-primary">
              {(user?.name ?? 'A').charAt(0).toUpperCase()}
            </div>
            <div className="hidden leading-tight md:block">
              <p className="max-w-[10rem] truncate text-xs font-bold text-on-surface">{user?.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                {user?.role === 'super_admin' ? 'Super admin' : 'Admin'}
              </p>
            </div>
            <IconButton
              icon="logout"
              label="Log out"
              onClick={() => {
                if (!confirmLeave()) return;
                logout();
                navigate('/admin/login', { replace: true });
              }}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
