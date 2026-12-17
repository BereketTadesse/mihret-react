import { useMemo, useState, type ReactNode } from 'react';
import type { CollectionApi, Entity, NewEntity } from '../../content/types';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText, useCollection } from '../hooks';
import { FieldGrid } from './FormFields';
import { validateFields, type FieldDef, type FieldErrors } from './fieldDefs';
import { SortableList } from './SortableList';
import { Badge, Button, EmptyState, ErrorBanner, IconButton, LoadingBlock, Modal, PageHeader } from './ui';

export interface RowView {
  image?: string;
  imageFit?: 'cover' | 'contain' | 'portrait';
  icon?: string;
  iconClass?: string;
  title: string;
  subtitle?: string;
  badges?: ReactNode;
}

type FormValues<T extends Entity> = NewEntity<T>;

/**
 * List + modal form for a simple collection: add, edit, delete, drag to
 * reorder. Used by Categories, Services, Team and Clients.
 */
export function CollectionManager<T extends Entity>({
  source,
  title,
  eyebrow,
  description,
  noun,
  emptyIcon,
  fields,
  blank,
  row,
  beforeCreate,
  deleteBlocker,
  deleteWarning,
  extra,
}: {
  source: CollectionApi<T>;
  title: string;
  eyebrow?: string;
  description?: string;
  /** Singular name, e.g. "service". */
  noun: string;
  emptyIcon: string;
  fields: FieldDef<FormValues<T>>[];
  blank: FormValues<T>;
  row: (item: T) => RowView;
  beforeCreate?: (values: FormValues<T>, existing: T[]) => FormValues<T> | string;
  deleteBlocker?: (item: T) => string | null;
  deleteWarning?: (item: T) => string;
  extra?: ReactNode;
}) {
  const { items, setItems, loading, error, reload } = useCollection(source);
  const { toast, confirm } = useFeedback();
  const { isSuperAdmin } = useAuth();
  const [editing, setEditing] = useState<{ id: string | null; values: FormValues<T>; initial: string } | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => !!editing && JSON.stringify(editing.values) !== editing.initial, [editing]);

  const open = (item: T | null) => {
    const values = item ? (stripMeta(item) as FormValues<T>) : structuredClone(blank);
    setErrors({});
    setEditing({ id: item?.id ?? null, values, initial: JSON.stringify(values) });
  };

  const close = async () => {
    if (dirty && !(await confirm({ title: 'Discard changes?', message: 'Your edits to this item have not been saved.', confirmLabel: 'Discard', danger: true }))) return;
    setEditing(null);
  };

  const save = async () => {
    if (!editing) return;
    const errs = validateFields(fields, editing.values);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setSaving(true);
    try {
      if (editing.id) {
        await source.update(editing.id, editing.values as Partial<Omit<T, 'id'>>);
        toast(`${capitalize(noun)} updated`);
      } else {
        const prepared = beforeCreate ? beforeCreate(editing.values, items) : editing.values;
        if (typeof prepared === 'string') {
          toast(prepared, 'error');
          return;
        }
        await source.create(prepared);
        toast(`${capitalize(noun)} added`);
      }
      setEditing(null);
      reload();
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: T) => {
    const blocked = deleteBlocker?.(item);
    if (blocked) {
      toast(blocked, 'error');
      return;
    }
    const view = row(item);
    const ok = await confirm({
      title: `Delete ${noun}?`,
      message: deleteWarning?.(item) ?? `"${view.title}" will be removed from the website. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await source.remove(item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
      toast(`${capitalize(noun)} deleted`);
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  const reorder = async (ids: string[]) => {
    const prev = items;
    setItems(ids.map((id, order) => ({ ...items.find((i) => i.id === id)!, order })));
    try {
      await source.reorder(ids);
      toast('Order saved');
    } catch (e) {
      setItems(prev);
      toast(errorText(e), 'error');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <Button icon="add" onClick={() => open(null)}>
            Add {noun}
          </Button>
        }
      />
      {extra}
      {error ? (
        <ErrorBanner message={error} onRetry={reload} />
      ) : loading ? (
        <LoadingBlock />
      ) : items.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={`No ${noun}s yet`}
          text={`Add your first ${noun} and it will appear on the website.`}
          action={
            <Button icon="add" onClick={() => open(null)}>
              Add {noun}
            </Button>
          }
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-on-surface-variant">
            {items.length} {noun}
            {items.length === 1 ? '' : 's'} · drag <span className="material-symbols-outlined align-middle text-[14px]">drag_indicator</span> to change the order on the website
          </p>
          <SortableList
            items={items}
            onReorder={reorder}
            renderItem={(item) => {
              const v = row(item);
              return (
                <div className="flex items-center gap-4">
                  {v.image !== undefined ? (
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-outline-variant/15 bg-surface">
                      {v.image ? (
                        <img
                          src={v.image}
                          alt=""
                          className={`h-full w-full ${v.imageFit === 'contain' ? 'object-contain p-1.5' : v.imageFit === 'portrait' ? 'object-cover object-top' : 'object-cover'}`}
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-on-surface-variant/50">
                          <span className="material-symbols-outlined">image</span>
                        </div>
                      )}
                    </div>
                  ) : v.icon ? (
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${v.iconClass ?? 'bg-primary'}`}>
                      <span className="material-symbols-outlined">{v.icon}</span>
                    </div>
                  ) : null}
                  <button type="button" onClick={() => open(item)} className="min-w-0 flex-1 text-left">
                    <p className="truncate font-headline font-bold text-on-surface hover:text-primary">{v.title}</p>
                    {v.subtitle && <p className="truncate text-xs text-on-surface-variant">{v.subtitle}</p>}
                    {v.badges && <div className="mt-1.5 flex flex-wrap gap-1.5">{v.badges}</div>}
                  </button>
                  <div className="flex shrink-0">
                    <IconButton icon="edit" label={`Edit ${v.title}`} onClick={() => open(item)} />
                    {isSuperAdmin && <IconButton icon="delete" label={`Delete ${v.title}`} danger onClick={() => remove(item)} />}
                  </div>
                </div>
              );
            }}
          />
        </>
      )}

      <Modal
        open={!!editing}
        onClose={close}
        wide
        title={editing?.id ? `Edit ${noun}` : `New ${noun}`}
        footer={
          <>
            {dirty && <Badge tone="primary">Unsaved</Badge>}
            <span className="flex-1" />
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button icon="check" loading={saving} onClick={save}>
              Save
            </Button>
          </>
        }
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <FieldGrid
              fields={fields}
              values={editing.values}
              errors={errors}
              onChange={(key, v) => setEditing((s) => s && { ...s, values: { ...s.values, [key]: v } })}
            />
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
    </>
  );
}

function stripMeta<T extends Entity>(item: T) {
  const copy: Partial<T> = { ...item };
  delete copy.id;
  delete copy.order;
  return copy;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
