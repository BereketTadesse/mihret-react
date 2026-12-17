import { api } from '../../content/api';
import type { ClientRecord } from '../../content/types';
import { CollectionManager } from '../components/CollectionManager';

export default function ClientsPage() {
  return (
    <CollectionManager<ClientRecord>
      source={api.clients}
      eyebrow="Home page"
      title="Clients"
      description="Logos in the scrolling “Our clients” strip on the Home page."
      noun="client"
      emptyIcon="handshake"
      blank={{ name: '', logo: '' }}
      fields={[
        { key: 'name', label: 'Company name', type: 'text', required: true },
        { key: 'logo', label: 'Logo', type: 'logo', required: true, hint: 'A transparent PNG looks best' },
      ]}
      row={(c) => ({ image: c.logo, imageFit: 'contain', title: c.name })}
    />
  );
}
