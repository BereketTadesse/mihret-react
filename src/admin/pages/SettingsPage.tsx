import { useState, type FormEvent } from 'react';
import { api } from '../../content/api';
import { resetMockData } from '../../content/api/mockApi';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText } from '../hooks';
import { Badge, Button, Card, Field, PageHeader, SectionTitle, TextInput } from '../components/ui';

const ROLE_LABEL = { super_admin: 'Super admin', admin: 'Admin' } as const;

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Admin" title="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <AccountCard />
        <PasswordCard />
        <DataSourceCard />
      </div>
    </>
  );
}

function AccountCard() {
  const { user, updateSession } = useAuth();
  const { toast } = useFeedback();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== user?.email.toLowerCase();
  const dirty = name.trim() !== user?.name || emailChanged;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast('Name cannot be empty', 'error');
    if (emailChanged && !currentPassword) return toast('Enter your current password to change your email', 'error');
    setSaving(true);
    try {
      const updated = await api.account.update({
        name: name.trim(),
        ...(emailChanged ? { email: email.trim(), currentPassword } : {}),
      });
      updateSession({ user: updated });
      setCurrentPassword('');
      toast('Account updated');
    } catch (err) {
      toast(errorText(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 md:p-7">
      <form onSubmit={save}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <SectionTitle>Account</SectionTitle>
          {user && <Badge tone={user.role === 'super_admin' ? 'primary' : 'neutral'}>{ROLE_LABEL[user.role]}</Badge>}
        </div>
        <div className="space-y-4">
          <Field label="Name" required>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Email" required hint="You log in with this email">
            <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          {emailChanged && (
            <Field label="Current password" required hint="Needed to change your login email">
              <TextInput
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
            </Field>
          )}
        </div>
        <Button type="submit" icon="check" className="mt-6" loading={saving} disabled={!dirty}>
          Save account
        </Button>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const { updateSession } = useAuth();
  const { toast } = useFeedback();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const mismatch = confirm.length > 0 && next !== confirm;
  const tooShort = next.length > 0 && next.length < 8;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return toast('Enter your current password', 'error');
    if (next.length < 8) return toast('New password must be at least 8 characters', 'error');
    if (next !== confirm) return toast('The new passwords do not match', 'error');
    setSaving(true);
    try {
      const token = await api.account.changePassword(current, next);
      updateSession({ token });
      setCurrent('');
      setNext('');
      setConfirm('');
      toast('Password changed. You were logged out on other devices.');
    } catch (err) {
      toast(errorText(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 md:p-7">
      <form onSubmit={save}>
        <SectionTitle hint="Changing it logs you out on every other device.">Change password</SectionTitle>
        <div className="space-y-4">
          <Field label="Current password" required>
            <TextInput type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
          </Field>
          <Field label="New password" required error={tooShort ? 'At least 8 characters' : undefined}>
            <TextInput
              type="password"
              value={next}
              invalid={tooShort}
              onChange={(e) => setNext(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Repeat new password" required error={mismatch ? 'Does not match the new password' : undefined}>
            <TextInput
              type="password"
              value={confirm}
              invalid={mismatch}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
        </div>
        <Button type="submit" icon="lock_reset" className="mt-6" loading={saving} disabled={!current || !next || !confirm}>
          Change password
        </Button>
      </form>
    </Card>
  );
}

function DataSourceCard() {
  const { confirm, toast } = useFeedback();
  const [resetting, setResetting] = useState(false);

  const reset = async () => {
    const ok = await confirm({
      title: 'Reset demo data?',
      message: 'All changes made in this browser will be lost and the content goes back to what is in the code.',
      confirmLabel: 'Reset',
      danger: true,
    });
    if (!ok) return;
    setResetting(true);
    try {
      await resetMockData();
      toast('Demo data reset');
    } finally {
      setResetting(false);
    }
  };

  return (
    <Card className="p-5 md:p-7">
      <SectionTitle>Data source</SectionTitle>
      <div className="mb-4 flex items-center gap-2">
        {api.mode === 'mock' ? <Badge tone="primary">Demo (this browser)</Badge> : <Badge tone="success">Live API</Badge>}
      </div>
      {api.mode === 'mock' ? (
        <>
          <p className="text-sm leading-relaxed text-on-surface-variant">
            The backend is not connected, so edits are stored in this browser only and visitors still see the original content.
            Account and password changes need the backend. Set{' '}
            <code className="rounded bg-surface-container-highest px-1.5 py-0.5 text-xs">VITE_API_URL</code> to connect it.
          </p>
          <Button variant="danger" icon="restart_alt" className="mt-5" loading={resetting} onClick={reset}>
            Reset demo data
          </Button>
        </>
      ) : (
        <p className="text-sm text-on-surface-variant">Connected to {import.meta.env.VITE_API_URL}</p>
      )}
    </Card>
  );
}
