import { useMemo, useState } from 'react';
import { api } from '../../content/api';
import type { MessageRecord } from '../../content/types';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText, useCollection } from '../hooks';
import { formatDate } from '../format';
import { Badge, Button, Card, EmptyState, ErrorBanner, Icon, IconButton, LoadingBlock, PageHeader } from '../components/ui';

export default function MessagesPage() {
  const { items, setItems, loading, error, reload } = useCollection(api.messages);
  const { toast, confirm } = useFeedback();
  const { isSuperAdmin } = useAuth();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .filter((m) => filter === 'all' || !m.read),
    [items, filter],
  );
  const unread = items.filter((m) => !m.read).length;

  const setRead = async (m: MessageRecord, read: boolean) => {
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, read } : x)));
    try {
      await api.messages.update(m.id, { read });
    } catch (e) {
      setItems((l) => l.map((x) => (x.id === m.id ? m : x)));
      toast(errorText(e), 'error');
    }
  };

  const toggleOpen = (m: MessageRecord) => {
    setOpenId((id) => (id === m.id ? null : m.id));
    if (!m.read) setRead(m, true);
  };

  const remove = async (m: MessageRecord) => {
    if (!(await confirm({ title: 'Delete message?', message: `The message from ${m.name} will be deleted.`, confirmLabel: 'Delete', danger: true }))) return;
    try {
      await api.messages.remove(m.id);
      setItems((l) => l.filter((x) => x.id !== m.id));
      toast('Message deleted');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        description="Sent from the contact form. They are also emailed to the address set under Contact & Social."
        actions={
          <div className="flex rounded-xl border border-outline-variant/30 p-1">
            {(['all', 'unread'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors ${
                  filter === f ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {f === 'all' ? `All (${items.length})` : `Unread (${unread})`}
              </button>
            ))}
          </div>
        }
      />

      {api.mode === 'mock' && (
        <p className="mb-4 flex items-start gap-2 rounded-xl border border-outline-variant/20 bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
          <Icon name="info" className="text-[16px] text-primary" />
          Demo mode: only messages sent from the contact form in this browser are listed. Visitors' messages will appear here once the backend is connected.
        </p>
      )}

      {error ? (
        <ErrorBanner message={error} onRetry={reload} />
      ) : loading ? (
        <LoadingBlock />
      ) : list.length === 0 ? (
        <EmptyState icon="mail" title={filter === 'unread' ? 'All caught up' : 'No messages yet'} text="New contact-form messages will show up here." />
      ) : (
        <div className="space-y-2">
          {list.map((m) => {
            const open = openId === m.id;
            return (
              <Card key={m.id} className={`overflow-hidden ${!m.read ? 'border-primary/30' : ''}`}>
                <button type="button" onClick={() => toggleOpen(m)} className="flex w-full items-center gap-4 p-4 text-left" aria-expanded={open}>
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.read ? 'bg-transparent' : 'bg-primary'}`} aria-label={m.read ? undefined : 'Unread'} />
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-headline font-black text-primary">
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`truncate text-sm ${m.read ? 'font-semibold' : 'font-black'}`}>{m.name}</p>
                      {!m.read && <Badge tone="primary">New</Badge>}
                    </div>
                    <p className="truncate text-xs text-on-surface-variant">{open ? m.email : m.message}</p>
                  </div>
                  <span className="hidden shrink-0 text-[11px] text-on-surface-variant sm:block">{formatDate(m.createdAt)}</span>
                  <Icon name={open ? 'expand_less' : 'expand_more'} className="text-on-surface-variant" />
                </button>
                {open && (
                  <div className="border-t border-outline-variant/15 px-4 pb-4 pt-4 sm:pl-[4.75rem]">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-on-surface">{m.message}</p>
                    <p className="mt-3 text-[11px] text-on-surface-variant sm:hidden">{formatDate(m.createdAt)}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to Mihret Multimedia')}`}>
                        <Button size="sm" icon="reply" tabIndex={-1}>
                          Reply by email
                        </Button>
                      </a>
                      <Button size="sm" variant="secondary" icon="mark_email_unread" onClick={() => setRead(m, false)}>
                        Mark unread
                      </Button>
                      <span className="flex-1" />
                      {isSuperAdmin && <IconButton icon="delete" label="Delete message" danger onClick={() => remove(m)} />}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
