import { api } from '../../content/api';
import type { CategoryRecord } from '../../content/types';
import { slugify } from '../../content/utils';
import { CollectionManager } from '../components/CollectionManager';
import { Badge } from '../components/ui';
import { useCollection } from '../hooks';

export default function CategoriesPage() {
  const { items: projects } = useCollection(api.projects);
  const countFor = (id: string) => projects.filter((p) => p.categoryId === id).length;

  return (
    <CollectionManager<CategoryRecord>
      source={api.categories}
      eyebrow="Portfolio"
      title="Categories"
      description="Portfolio sections such as Movies & Documentaries. Each project belongs to one category."
      noun="category"
      emptyIcon="category"
      blank={{ label: '', tagline: '', icon: 'movie', accent: 'from-amber-600 to-orange-700', serviceImage: '', serviceDescription: '' }}
      fields={[
        { key: 'label', label: 'Name', type: 'text', required: true, placeholder: 'e.g. Music Videos' },
        { key: 'tagline', label: 'Tagline', type: 'text', placeholder: 'e.g. Stories that move the world.' },
        { key: 'icon', label: 'Icon', type: 'icon', required: true },
        { key: 'accent', label: 'Colour', type: 'accent', required: true },
        { key: 'serviceDescription', label: 'Description', type: 'textarea', rows: 3 },
        { key: 'serviceImage', label: 'Image', type: 'image' },
      ]}
      beforeCreate={(values, existing) => {
        const id = slugify(values.label);
        if (!id) return 'Name must contain letters or numbers';
        if (existing.some((c) => c.id === id)) return 'A category with this name already exists';
        return { ...values, id };
      }}
      deleteBlocker={(c) => {
        const n = countFor(c.id);
        return n ? `“${c.label}” still has ${n} project${n === 1 ? '' : 's'}. Move or delete them first.` : null;
      }}
      row={(c) => ({
        icon: c.icon,
        iconClass: `bg-gradient-to-br ${c.accent}`,
        title: c.label,
        subtitle: c.tagline,
        badges: (
          <>
            <Badge tone="primary">{countFor(c.id)} project{countFor(c.id) === 1 ? '' : 's'}</Badge>
            <Badge tone="muted">/{c.id}</Badge>
          </>
        ),
      })}
    />
  );
}
