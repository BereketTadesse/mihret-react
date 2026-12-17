import { api } from '../../content/api';
import type { TeamMemberRecord } from '../../content/types';
import { CollectionManager } from '../components/CollectionManager';
import { Badge } from '../components/ui';

export default function TeamPage() {
  return (
    <CollectionManager<TeamMemberRecord>
      source={api.team}
      eyebrow="About page"
      title="Team"
      description="Team members shown in the “Meet the creatives” carousel on the About page."
      noun="team member"
      emptyIcon="groups"
      blank={{ name: '', role: '', focus: '', experience: '', highlights: '', photo: '', accent: '' }}
      fields={[
        { key: 'photo', label: 'Photo', type: 'portrait', required: true },
        { key: 'name', label: 'Full name', type: 'text', required: true, half: true },
        { key: 'role', label: 'Role', type: 'text', required: true, half: true, placeholder: 'e.g. Cinematographer & Editor' },
        { key: 'accent', label: 'Short label', type: 'text', half: true, placeholder: 'e.g. Visual Direction', hint: 'Shown above the name on mobile' },
        { key: 'experience', label: 'Experience', type: 'text', half: true, placeholder: 'e.g. 4 years' },
        { key: 'focus', label: 'Focus areas', type: 'text', placeholder: 'Comma separated, the first one is shown as a tag' },
        { key: 'highlights', label: 'Skills & highlights', type: 'textarea', rows: 3 },
      ]}
      row={(m) => ({
        image: m.photo,
        imageFit: 'portrait',
        title: m.name,
        subtitle: m.role,
        badges: m.accent ? <Badge>{m.accent}</Badge> : undefined,
      })}
    />
  );
}
