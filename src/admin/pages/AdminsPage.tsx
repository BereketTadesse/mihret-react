import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../../content/api';
import type { AdminAccount, AdminRole } from '../../content/types';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText } from '../hooks';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Field,
  Icon,
  IconButton,
  LoadingBlock,
  Modal,
  PageHeader,
  Select,
  TextInput,
} from '../components/ui';

const ROLE_LABEL: Record<AdminRole, string> = { super_admin: 'Super admin', admin: 'Admin' };
const ROLE_HINT: Record<AdminRole, string> = {
  admin: 'Can add and edit content, but not delete it or manage admins',
  super_admin: 'Full access, including deleting content and managing admins',
};

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit'; admin: AdminAccount }
  | { kind: 'password'; admin: AdminAccount }
  | null;

/** Super admin only: who can log in to the admin panel. */
export default function AdminsPage() {
  const { user } = useAuth();
  const { toast, confirm } = useFeedback();
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const load = useCallback(() => {
    api.admins
      .list()
      .then((list) => {
        setAdmins(list);
        setError(null);
      })
      .catch((e) => setError(errorText(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const isMe = (a: AdminAccount) => a.email.toLowerCase() === user?.email.toLowerCase();

  const remove = async (a: AdminAccount) => {
    const ok = await confirm({
      title: 'Remove admin?',
      message: `${a.name} (${a.email}) will no longer be able to log in. Content they made stays.`,
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.admins.remove(a.id);
      setAdmins((list) => list.filter((x) => x.id !== a.id));
      toast('Admin removed');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  const done = (message: string) => {
    setDialog(null);
    toast(message);
    load();
  };

  return (
    <>
      <PageHeader
        eyebrow="Super admin"
        title="Admins"
        description="Everyone who can log in to this panel. Admins can add and edit content; only super admins can delete content and manage admins."
        actions={
          <Button icon="person_add" onClick={() => setDialog({ kind: 'create' })}>
            Add admin
          </Button>
        }
      />

      {error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock />
      ) : admins.length === 0 ? (
        <EmptyState icon="group" title="No admins" />
      ) : (
        <div className="space-y-3">
          {admins.map((a) => (
            <Card key={a.id} className="flex items-center gap-4 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon name={a.role === 'super_admin' ? 'shield_person' : 'person'} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-headline font-bold text-on-surface">
                  <span className="truncate">{a.name}</span>
                  <Badge tone={a.role === 'super_admin' ? 'primary' : 'neutral'}>{ROLE_LABEL[a.role]}</Badge>
                  {isMe(a) && <Badge tone="muted">You</Badge>}
                </p>
                <p className="truncate text-xs text-on-surface-variant">
                  {a.email} · added {new Date(a.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </p>
              </div>
              <div className="flex shrink-0">
                <IconButton icon="edit" label={`Edit ${a.name}`} onClick={() => setDialog({ kind: 'edit', admin: a })} />
                {!isMe(a) && (
                  <>
                    <IconButton
                      icon="lock_reset"
                      label={`Set a new password for ${a.name}`}
                      onClick={() => setDialog({ kind: 'password', admin: a })}
                    />
                    <IconButton icon="person_remove" label={`Remove ${a.name}`} danger onClick={() => remove(a)} />
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {dialog?.kind === 'create' && <CreateDialog onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'edit' && (
        <EditDialog admin={dialog.admin} isMe={isMe(dialog.admin)} onClose={() => setDialog(null)} onDone={done} />
      )}
      {dialog?.kind === 'password' && <PasswordDialog admin={dialog.admin} onClose={() => setDialog(null)} onDone={done} />}
    </>
  );
}

interface DialogProps {
  onClose: () => void;
  onDone: (message: string) => void;
}

function RoleField({ value, onChange, disabled }: { value: AdminRole; onChange: (r: AdminRole) => void; disabled?: boolean }) {
  return (
    <Field label="Role" hint={disabled ? 'You cannot change your own role' : ROLE_HINT[value]}>
      <Select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as AdminRole)}>
        <option value="admin">{ROLE_LABEL.admin}</option>
        <option value="super_admin">{ROLE_LABEL.super_admin}</option>
      </Select>
    </Field>
  );
}

function useSubmit(onDone: (m: string) => void) {
  const { toast } = useFeedback();
  const [saving, setSaving] = useState(false);
  const run = async (work: () => Promise<unknown>, message: string) => {
    setSaving(true);
    try {
      await work();
      onDone(message);
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setSaving(false);
    }
  };
  return { saving, run };
}

function CreateDialog({ onClose, onDone }: DialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('admin');
  const { saving, run } = useSubmit(onDone);
  const valid = name.trim() && email.includes('@') && password.length >= 8;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!valid) return;
    run(() => api.admins.create({ name: name.trim(), email: email.trim(), password, role }), `${name.trim()} can now log in`);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Add admin"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon="person_add" loading={saving} disabled={!valid} onClick={() => submit()}>
            Add admin
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </Field>
        <Field label="Email" required hint="They log in with this email">
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
        </Field>
        <Field
          label="First password"
          required
          error={password && password.length < 8 ? 'At least 8 characters' : undefined}
          hint="Share it with them privately. They can change it in Settings."
        >
          <TextInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        <RoleField value={role} onChange={setRole} />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function EditDialog({ admin, isMe, onClose, onDone }: DialogProps & { admin: AdminAccount; isMe: boolean }) {
  const { updateSession } = useAuth();
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [role, setRole] = useState<AdminRole>(admin.role);
  const { saving, run } = useSubmit(onDone);
  const dirty = name.trim() !== admin.name || email.trim().toLowerCase() !== admin.email || role !== admin.role;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!dirty || !name.trim()) return;
    run(async () => {
      const updated = await api.admins.update(admin.id, {
        name: name.trim(),
        ...(isMe ? {} : { email: email.trim() }),
        ...(role !== admin.role ? { role } : {}),
      });
      if (isMe) updateSession({ user: { email: updated.email, name: updated.name, role: updated.role } });
    }, 'Admin updated');
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit ${admin.name}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon="check" loading={saving} disabled={!dirty || !name.trim()} onClick={() => submit()}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" required hint={isMe ? 'To change your own email, use Settings' : undefined}>
          <TextInput type="email" value={email} disabled={isMe} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <RoleField value={role} onChange={setRole} disabled={isMe} />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function PasswordDialog({ admin, onClose, onDone }: DialogProps & { admin: AdminAccount }) {
  const [password, setPassword] = useState('');
  const { saving, run } = useSubmit(onDone);
  const valid = password.length >= 8;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!valid) return;
    run(() => api.admins.resetPassword(admin.id, password), `New password set for ${admin.name}`);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Set a new password"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon="lock_reset" loading={saving} disabled={!valid} onClick={() => submit()}>
            Set password
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-on-surface-variant">
          For when {admin.name} forgot their password. They will be logged out everywhere and must log in with the new one.
        </p>
        <Field
          label="New password"
          required
          error={password && !valid ? 'At least 8 characters' : undefined}
          hint="Share it with them privately. They can change it in Settings."
        >
          <TextInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus autoComplete="new-password" />
        </Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
