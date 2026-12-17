import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ThemeToggle from '../../components/ThemeToggle';
import { api } from '../../content/api';
import { useAuth } from '../auth/authContext';
import { errorText } from '../hooks';
import { Button, Field, Icon, TextInput } from '../components/ui';

const DEMO_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@mihret.com';
const DEMO_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'mihret-admin';
const isDemo = api.mode === 'mock';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';
  const [email, setEmail] = useState(isDemo ? DEMO_EMAIL : '');
  const [password, setPassword] = useState(isDemo ? DEMO_PASSWORD : '');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const signIn = async (mail: string, pass: string) => {
    setError(null);
    setBusy(true);
    try {
      await login(mail, pass);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(email, password);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 font-body text-on-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,75,28,0.18),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(240,120,80,0.12),transparent_35%)]" />
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <motion.div
        className="relative w-full max-w-md"
        initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-8 text-center">
          <h1 className="font-headline text-5xl font-black uppercase tracking-[-0.04em]">
            MIHRET<span className="text-primary">.</span>
          </h1>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.35em] text-primary">Admin Studio</p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-2xl border border-outline-variant/15 bg-surface-variant/40 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:p-9"
        >
          <h2 className="font-headline text-2xl font-bold uppercase tracking-tight">Sign in</h2>
          <p className="mb-7 mt-1 text-sm text-on-surface-variant">Manage projects, team, clients and site content.</p>

          <div className="space-y-5">
            <Field label="Email">
              <TextInput type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Field label="Password">
              <div className="relative">
                <TextInput
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary"
                >
                  <Icon name={show ? 'visibility_off' : 'visibility'} className="text-[20px]" />
                </button>
              </div>
            </Field>
          </div>

          {error && (
            <p className="mt-5 flex items-center gap-2 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error" role="alert">
              <Icon name="error" className="text-[18px]" /> {error}
            </p>
          )}

          <Button type="submit" loading={busy} className="mt-7 w-full py-4" icon="login">
            Sign in
          </Button>

          {isDemo && (
            <>
              <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/60">
                <span className="h-px flex-1 bg-outline-variant/30" /> or <span className="h-px flex-1 bg-outline-variant/30" />
              </div>
              <Button variant="secondary" className="w-full py-4" icon="bolt" disabled={busy} onClick={() => signIn(DEMO_EMAIL, DEMO_PASSWORD)}>
                Enter demo
              </Button>
              <p className="mt-4 text-center text-[11px] leading-relaxed text-on-surface-variant">
                Demo login: <strong>{DEMO_EMAIL}</strong> / <strong>{DEMO_PASSWORD}</strong>
                <br />
                Changes are saved in this browser only.
              </p>
            </>
          )}
        </form>

        <a href="/" className="mt-6 flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-on-surface-variant hover:text-primary">
          <Icon name="arrow_back" className="text-[16px]" /> Back to website
        </a>
      </motion.div>
    </div>
  );
}
