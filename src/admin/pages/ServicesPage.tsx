import { api } from '../../content/api';
import type { ServiceRecord } from '../../content/types';
import { CollectionManager } from '../components/CollectionManager';

export default function ServicesPage() {
  return (
    <CollectionManager<ServiceRecord>
      source={api.services}
      eyebrow="Services page"
      title="Services"
      description="The service cards shown on the Services page."
      noun="service"
      emptyIcon="design_services"
      blank={{ title: '', body: '', icon: 'movie', img: '' }}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true, placeholder: 'e.g. Event Production' },
        { key: 'icon', label: 'Icon', type: 'icon', required: true },
        { key: 'body', label: 'Description', type: 'textarea', required: true, rows: 4 },
        { key: 'img', label: 'Card image', type: 'image', required: true },
      ]}
      row={(s) => ({ image: s.img, title: s.title, subtitle: s.body })}
    />
  );
}
