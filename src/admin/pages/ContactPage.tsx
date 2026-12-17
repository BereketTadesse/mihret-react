import { api } from '../../content/api';
import type { SiteSettings } from '../../content/types';
import { Badge, Button, Card, ErrorBanner, Field, Icon, LoadingBlock, PageHeader, SectionTitle, TextArea, TextInput } from '../components/ui';
import { useSettingsForm } from './useSettingsForm';

const SOCIALS: { key: keyof SiteSettings['social']; label: string }[] = [
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'telegram', label: 'Telegram' },
];

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);

export default function ContactPage() {
  const { draft, setDraft, error, reload, dirty, saving, save, discard } = useSettingsForm(api.site);

  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  if (!draft) return <LoadingBlock />;

  const set = <K extends keyof SiteSettings>(key: K, v: SiteSettings[K]) => setDraft((d) => d && { ...d, [key]: v });
  const setSocial = (key: keyof SiteSettings['social'], v: string) => set('social', { ...draft.social, [key]: v });

  const validate = (d: SiteSettings) => {
    if (!d.phone.trim()) return 'Phone is required';
    if (!isEmail(d.email)) return 'Enter a valid public email';
    if (!isEmail(d.formRecipientEmail)) return 'Enter a valid email for contact-form messages';
    const badLink = SOCIALS.find((s) => d.social[s.key] && !/^https?:\/\//i.test(d.social[s.key]));
    if (badLink) return `${badLink.label} link must start with https://`;
    return null;
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(validate);
      }}
    >
      <PageHeader
        eyebrow="Site-wide"
        title="Contact & social"
        description="Used on the Contact page and in the footer of every page."
        actions={
          <>
            {dirty && <Badge tone="primary">Unsaved</Badge>}
            <Button variant="secondary" onClick={discard} disabled={!dirty}>
              Discard
            </Button>
            <Button type="submit" icon="check" loading={saving} disabled={!dirty}>
              Save changes
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 md:p-7">
          <SectionTitle>Contact details</SectionTitle>
          <div className="space-y-5">
            <Field label="Phone" required>
              <TextInput type="tel" value={draft.phone} onChange={(e) => set('phone', e.target.value)} />
            </Field>
            <Field label="Public email" required>
              <TextInput type="email" value={draft.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field label="Address" hint="Line breaks are kept">
              <TextArea rows={2} value={draft.address} onChange={(e) => set('address', e.target.value)} />
            </Field>
            <Field label="Send contact-form messages to" required hint="Not shown on the site">
              <TextInput type="email" value={draft.formRecipientEmail} onChange={(e) => set('formRecipientEmail', e.target.value)} />
            </Field>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5 md:p-7">
            <SectionTitle hint="Leave a link empty to hide that icon.">Social links</SectionTitle>
            <div className="space-y-4">
              {SOCIALS.map((s) => (
                <Field key={s.key} label={s.label}>
                  <div className="flex gap-2">
                    <TextInput type="url" value={draft.social[s.key]} onChange={(e) => setSocial(s.key, e.target.value)} placeholder="https://…" />
                    {draft.social[s.key] && (
                      <a
                        href={draft.social[s.key]}
                        target="_blank"
                        rel="noreferrer"
                        title="Open link"
                        className="flex w-[46px] shrink-0 items-center justify-center rounded-xl border border-outline-variant/30 text-on-surface-variant hover:border-primary/50 hover:text-primary"
                      >
                        <Icon name="open_in_new" className="text-[18px]" />
                      </a>
                    )}
                  </div>
                </Field>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-7">
            <SectionTitle>Footer</SectionTitle>
            <Field label="Footer text">
              <TextArea rows={2} value={draft.footerTagline} onChange={(e) => set('footerTagline', e.target.value)} />
            </Field>
          </Card>
        </div>
      </div>
    </form>
  );
}
