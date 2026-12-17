import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../content/api';
import type { ProjectRecord } from '../../content/types';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText, useCollection } from '../hooks';
import { SortableList } from '../components/SortableList';
import { Badge, Button, EmptyState, ErrorBanner, Icon, IconButton, LoadingBlock, PageHeader, Select, TextInput } from '../components/ui';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'all';
  const [query, setQuery] = useState('');
  const { toast, confirm } = useFeedback();
  const { isSuperAdmin } = useAuth();
  const cats = useCollection(api.categories);
  const { items, setItems, loading, error, reload } = useCollection(api.projects);

  const catById = useMemo(() => new Map(cats.items.map((c) => [c.id, c])), [cats.items]);
  const catOrder = useMemo(() => new Map(cats.items.map((c, i) => [c.id, i])), [cats.items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((p) => category === 'all' || p.categoryId === category)
      .filter((p) => !q || [p.title, p.client, p.type].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => (catOrder.get(a.categoryId) ?? 99) - (catOrder.get(b.categoryId) ?? 99) || a.order - b.order);
  }, [items, category, query, catOrder]);

  const canReorder = category !== 'all' && !query.trim();

  const patch = async (p: ProjectRecord, change: Partial<ProjectRecord>, message: string) => {
    setItems((list) => list.map((x) => (x.id === p.id ? { ...x, ...change } : x)));
    try {
      await api.projects.update(p.id, change);
      toast(message);
    } catch (e) {
      setItems((list) => list.map((x) => (x.id === p.id ? p : x)));
      toast(errorText(e), 'error');
    }
  };

  const remove = async (p: ProjectRecord) => {
    const ok = await confirm({
      title: 'Delete project?',
      message: `“${p.title}” and its images will be removed from the website. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.projects.remove(p.id);
      setItems((list) => list.filter((x) => x.id !== p.id));
      toast('Project deleted');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  const reorder = async (ids: string[]) => {
    const prev = items;
    setItems((list) => list.map((p) => (ids.includes(p.id) ? { ...p, order: ids.indexOf(p.id) } : p)));
    try {
      await api.projects.reorder(ids);
      toast('Order saved');
    } catch (e) {
      setItems(prev);
      toast(errorText(e), 'error');
    }
  };

  const newLink = `/admin/projects/new${category !== 'all' ? `?category=${category}` : ''}`;

  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Everything shown on the Portfolio page. Featured projects also appear on the Home page (the first three)."
        actions={
          <Button icon="add" onClick={() => navigate(newLink)} disabled={!cats.items.length}>
            Add project
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,240px)_1fr]">
        <Select
          value={category}
          onChange={(e) => setParams(e.target.value === 'all' ? {} : { category: e.target.value }, { replace: true })}
          aria-label="Filter by category"
        >
          <option value="all">All categories ({items.length})</option>
          {cats.items.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} ({items.filter((p) => p.categoryId === c.id).length})
            </option>
          ))}
        </Select>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <TextInput className="pl-11" placeholder="Search by title, client or type…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {error || cats.error ? (
        <ErrorBanner message={error ?? cats.error ?? ''} onRetry={() => { reload(); cats.reload(); }} />
      ) : loading || cats.loading ? (
        <LoadingBlock />
      ) : !cats.items.length ? (
        <EmptyState
          icon="category"
          title="Create a category first"
          text="Projects are grouped into categories on the Portfolio page."
          action={<Button onClick={() => navigate('/admin/categories')}>Go to categories</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="movie"
          title={query ? 'No matching projects' : 'No projects here yet'}
          action={!query && <Button icon="add" onClick={() => navigate(newLink)}>Add project</Button>}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-on-surface-variant">
            {canReorder ? (
              <>Drag <span className="material-symbols-outlined align-middle text-[14px]">drag_indicator</span> to change the order inside this category.</>
            ) : (
              'Choose a single category (and clear the search) to reorder projects.'
            )}
          </p>
          <SortableList
            items={visible}
            onReorder={reorder}
            disabled={!canReorder}
            renderItem={(p) => {
              const cat = catById.get(p.categoryId);
              return (
                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                  <Link to={`/admin/projects/${encodeURIComponent(p.id)}`} className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-outline-variant/15 bg-black">
                      {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-contain" loading="lazy" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-headline font-bold text-on-surface hover:text-primary">{p.title}</p>
                      <p className="truncate text-xs text-on-surface-variant">
                        {[cat?.label, p.type, p.year].filter(Boolean).join(' · ')}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {p.featured && <Badge tone="primary"><Icon name="star" filled className="text-[11px]" /> Featured</Badge>}
                        {!p.published && <Badge tone="muted">Draft</Badge>}
                        <Badge>{p.images.length} image{p.images.length === 1 ? '' : 's'}</Badge>
                      </div>
                    </div>
                  </Link>
                  <div className="flex shrink-0 items-center">
                    <IconButton
                      icon="star"
                      label={p.featured ? 'Remove from featured' : 'Mark as featured'}
                      className={p.featured ? 'text-primary' : ''}
                      onClick={() => patch(p, { featured: !p.featured }, p.featured ? 'Removed from featured' : 'Marked as featured')}
                    />
                    <IconButton
                      icon={p.published ? 'visibility' : 'visibility_off'}
                      label={p.published ? 'Hide (make draft)' : 'Publish'}
                      onClick={() => patch(p, { published: !p.published }, p.published ? 'Project hidden from the website' : 'Project published')}
                    />
                    <IconButton icon="edit" label="Edit" onClick={() => navigate(`/admin/projects/${encodeURIComponent(p.id)}`)} />
                    {isSuperAdmin && <IconButton icon="delete" label="Delete" danger onClick={() => remove(p)} />}
                  </div>
                </div>
              );
            }}
          />
        </>
      )}
    </>
  );
}
