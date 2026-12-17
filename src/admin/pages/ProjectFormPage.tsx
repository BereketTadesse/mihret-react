import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../../content/api';
import type { NewEntity, ProjectRecord } from '../../content/types';
import { slugify } from '../../content/utils';
import { useAuth } from '../auth/authContext';
import { useFeedback } from '../feedback/feedbackContext';
import { confirmLeave, errorText, useCollection, useUnsavedChanges } from '../hooks';
import { GalleryEditor } from '../components/media';
import { Badge, Button, Card, ErrorBanner, Field, Icon, LoadingBlock, PageHeader, SectionTitle, Select, TextArea, TextInput, Toggle } from '../components/ui';

type Values = NewEntity<ProjectRecord>;
type Errors = Partial<Record<keyof Values, string>>;

const blank = (categoryId: string): Values => ({
  categoryId,
  slug: '',
  title: '',
  type: '',
  client: '',
  crew: '',
  description: '',
  fullDescription: '',
  images: [],
  featured: false,
  published: true,
  year: String(new Date().getFullYear()),
  location: 'Addis Ababa, Ethiopia',
});

export default function ProjectFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast, confirm } = useFeedback();
  const { isSuperAdmin } = useAuth();
  const cats = useCollection(api.categories);
  const all = useCollection(api.projects);

  const [values, setValues] = useState<Values | null>(null);
  const [initial, setInitial] = useState('');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Errors>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Load the project (edit) or start a blank one (new) once categories are known.
  useEffect(() => {
    if (cats.loading) return;
    let alive = true;
    const start: Promise<Values> = isNew
      ? Promise.resolve(blank(params.get('category') ?? cats.items[0]?.id ?? ''))
      : api.projects.get(id!).then((p) => {
          const copy: Partial<ProjectRecord> = { ...p };
          delete copy.order;
          return copy as Values;
        });
    start
      .then((v) => {
        if (!alive) return;
        setValues(v);
        setInitial(JSON.stringify(v));
      })
      .catch((e) => alive && setLoadError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [id, isNew, cats.loading, cats.items, params]);

  const dirty = !!values && JSON.stringify(values) !== initial;
  useUnsavedChanges(dirty);

  const category = useMemo(() => cats.items.find((c) => c.id === values?.categoryId), [cats.items, values?.categoryId]);

  if (loadError) return <ErrorBanner message={loadError} />;
  if (!values) return <LoadingBlock />;

  const set = <K extends keyof Values>(key: K, v: Values[K]) => {
    setValues((s) => {
      if (!s) return s;
      const next = { ...s, [key]: v };
      if (key === 'title' && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!values.title.trim()) e.title = 'Title is required';
    if (!values.slug.trim()) e.slug = 'Web address is required';
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.slug)) e.slug = 'Use lowercase letters, numbers and dashes only';
    else if (all.items.some((p) => p.categoryId === values.categoryId && p.slug === values.slug && p.id !== id))
      e.slug = 'Another project in this category already uses this address';
    if (!values.categoryId) e.categoryId = 'Choose a category';
    if (!values.type.trim()) e.type = 'Type is required';
    if (!values.description.trim()) e.description = 'Short description is required';
    if (!values.images.length) e.images = 'Add at least one image';
    return e;
  };

  const save = async () => {
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      toast('Please fix the highlighted fields', 'error');
      return;
    }
    setSaving(true);
    try {
      const clean = { ...values, title: values.title.trim(), slug: values.slug.trim() };
      if (isNew) {
        await api.projects.create(clean);
        toast('Project added');
      } else {
        const rest: Partial<Values> = { ...clean };
        delete rest.id;
        await api.projects.update(id!, rest);
        toast('Project saved');
      }
      setInitial(JSON.stringify(values));
      navigate(`/admin/projects?category=${values.categoryId}`);
    } catch (err) {
      toast(errorText(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: 'Delete project?', message: `“${values.title}” will be removed from the website. This cannot be undone.`, confirmLabel: 'Delete', danger: true }))) return;
    try {
      await api.projects.remove(id!);
      setInitial(JSON.stringify(values)); // nothing left to lose
      toast('Project deleted');
      navigate(`/admin/projects?category=${values.categoryId}`);
    } catch (err) {
      toast(errorText(err), 'error');
    }
  };

  const previewUrl = `/portfolio/${values.categoryId}/${values.slug}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Link
        to="/admin/projects"
        onClick={(e) => !confirmLeave() && e.preventDefault()}
        className="mb-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-on-surface-variant hover:text-primary"
      >
        <Icon name="arrow_back" className="text-[16px]" /> All projects
      </Link>
      <PageHeader
        eyebrow={category?.label ?? 'Portfolio'}
        title={isNew ? 'New project' : values.title || 'Edit project'}
        actions={
          <>
            {!isNew && values.published && (
              <a href={previewUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" icon="open_in_new" tabIndex={-1}>
                  View on site
                </Button>
              </a>
            )}
            <Button type="submit" icon="check" loading={saving}>
              {isNew ? 'Create project' : 'Save changes'}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="p-5 md:p-7">
            <SectionTitle>Details</SectionTitle>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Title" required error={errors.title} className="sm:col-span-2">
                <TextInput value={values.title} invalid={!!errors.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Journalist Tesfaye G/Mariam" />
              </Field>
              <Field
                label="Web address"
                required
                error={errors.slug}
                hint={`mihretmultimedia.com/portfolio/${values.categoryId || 'category'}/${values.slug || '…'}`}
                className="sm:col-span-2"
              >
                <TextInput
                  value={values.slug}
                  invalid={!!errors.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }}
                />
              </Field>
              <Field label="Type" required error={errors.type} hint="e.g. Documentary, Short Film, Wedding">
                <TextInput value={values.type} invalid={!!errors.type} onChange={(e) => set('type', e.target.value)} />
              </Field>
              <Field label="Client">
                <TextInput value={values.client} onChange={(e) => set('client', e.target.value)} />
              </Field>
              <Field label="Crew" className="sm:col-span-2" hint="e.g. Camera: Name | Edit: Name">
                <TextInput value={values.crew} onChange={(e) => set('crew', e.target.value)} />
              </Field>
              <Field label="Year">
                <TextInput value={values.year} inputMode="numeric" onChange={(e) => set('year', e.target.value)} />
              </Field>
              <Field label="Location">
                <TextInput value={values.location} onChange={(e) => set('location', e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card className="p-5 md:p-7">
            <SectionTitle>Story</SectionTitle>
            <div className="space-y-5">
              <Field label="Short description" required error={errors.description} hint="Shown on portfolio cards">
                <TextArea rows={3} value={values.description} invalid={!!errors.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label="Full description" hint="Shown on the project page. Leave empty to reuse the short description.">
                <TextArea rows={7} value={values.fullDescription} onChange={(e) => set('fullDescription', e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card className="p-5 md:p-7">
            <SectionTitle hint="The first image is the cover. Use the arrows to reorder.">Images</SectionTitle>
            <GalleryEditor value={values.images} onChange={(v) => set('images', v)} invalid={!!errors.images} />
            {errors.images && <p className="mt-2 text-xs font-medium text-error">{errors.images}</p>}
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <SectionTitle>Visibility</SectionTitle>
            <div className="space-y-5">
              <Field label="Category" required error={errors.categoryId}>
                <Select value={values.categoryId} invalid={!!errors.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
                  {!values.categoryId && <option value="">Choose…</option>}
                  {cats.items.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Toggle checked={values.published} onChange={(v) => set('published', v)} label="Published" description="Drafts are hidden from the website" />
              <Toggle checked={values.featured} onChange={(v) => set('featured', v)} label="Featured" description="Highlighted in its category and on the Home page" />
            </div>
          </Card>

          {values.images[0] && (
            <Card className="overflow-hidden">
              <div className="relative aspect-video bg-black">
                <img src={values.images[0]} alt="" className="h-full w-full object-contain" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-0 p-4">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-primary">{values.type || 'Type'}</span>
                  <p className="font-headline text-lg font-black uppercase leading-tight tracking-tight text-white">{values.title || 'Title'}</p>
                </div>
              </div>
              <p className="px-4 py-3 text-[11px] text-on-surface-variant">Card preview</p>
            </Card>
          )}

          {!isNew && isSuperAdmin && (
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Delete project</p>
                  <p className="text-xs text-on-surface-variant">Removes it from the website</p>
                </div>
                <Button variant="danger" size="sm" icon="delete" onClick={remove}>
                  Delete
                </Button>
              </div>
            </Card>
          )}
          {dirty && (
            <div className="flex justify-center">
              <Badge tone="primary">Unsaved changes</Badge>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
