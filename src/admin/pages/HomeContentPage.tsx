import { api } from '../../content/api';
import type { HomeContent, HomeHighlight } from '../../content/types';
import { ImageUploader } from '../components/media';
import { IconPicker } from '../components/pickers';
import { Badge, Button, Card, ErrorBanner, Field, LoadingBlock, PageHeader, SectionTitle, TextArea, TextInput } from '../components/ui';
import { useSettingsForm } from './useSettingsForm';

/** Accepts a bare video ID or any YouTube URL and returns the ID. */
function parseYoutubeId(input: string) {
  const v = input.trim();
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : v;
}

export default function HomeContentPage() {
  const { draft, setDraft, error, reload, dirty, saving, save, discard } = useSettingsForm(api.home);

  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  if (!draft) return <LoadingBlock />;

  const set = <K extends keyof HomeContent>(key: K, v: HomeContent[K]) => setDraft((d) => d && { ...d, [key]: v });
  const setHighlight = (i: number, patch: Partial<HomeHighlight>) =>
    set('highlights', draft.highlights.map((h, j) => (j === i ? { ...h, ...patch } : h)));
  const setParagraph = (i: number, v: string) => set('aboutParagraphs', draft.aboutParagraphs.map((p, j) => (j === i ? v : p)));
  const setBts = (i: number, v: string) => set('btsImages', draft.btsImages.map((p, j) => (j === i ? v : p)));

  const validate = (d: HomeContent) => {
    if (!d.heroText.trim()) return 'Hero text is required';
    if (!/^[\w-]{11}$/.test(d.showreelYoutubeId)) return 'Showreel needs a valid YouTube link or 11-character video ID';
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
        eyebrow="Content"
        title="Home page"
        description="Hero, Who We Are, Showreel and the Crafting the Vision section. Featured projects and clients are managed on their own pages."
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

      <div className="space-y-6">
        <Card className="p-5 md:p-7">
          <SectionTitle hint="The first screen visitors see.">Hero</SectionTitle>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Field label="Background image">
                <span />
              </Field>
              <ImageUploader value={draft.heroImage} onChange={(v) => set('heroImage', v)} />
            </div>
            <Field label="Intro text" required>
              <TextArea rows={6} value={draft.heroText} onChange={(e) => set('heroText', e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card className="p-5 md:p-7">
          <SectionTitle>Who we are</SectionTitle>
          <div className="space-y-5">
            {draft.aboutParagraphs.map((p, i) => (
              <Field key={i} label={`Paragraph ${i + 1}`}>
                <TextArea rows={3} value={p} onChange={(e) => setParagraph(i, e.target.value)} />
              </Field>
            ))}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Established badge" hint="e.g. Est. 2015">
                <TextInput value={draft.established} onChange={(e) => set('established', e.target.value)} />
              </Field>
              <Field label="Location badge">
                <TextInput value={draft.location} onChange={(e) => set('location', e.target.value)} />
              </Field>
            </div>
          </div>
        </Card>

        <Card className="p-5 md:p-7">
          <SectionTitle hint="Paste a YouTube link or video ID.">Showreel</SectionTitle>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-5">
              <Field label="YouTube video" required hint={`Video ID: ${draft.showreelYoutubeId || '—'}`}>
                <TextInput
                  value={draft.showreelYoutubeId}
                  onChange={(e) => set('showreelYoutubeId', parseYoutubeId(e.target.value))}
                  placeholder="https://youtu.be/…"
                />
              </Field>
              <div>
                <Field label="Cover image (before play)">
                  <span />
                </Field>
                <ImageUploader value={draft.showreelImage} onChange={(v) => set('showreelImage', v)} />
              </div>
            </div>
            <div>
              <Field label="Preview">
                <span />
              </Field>
              {/^[\w-]{11}$/.test(draft.showreelYoutubeId) ? (
                <div className="aspect-video overflow-hidden rounded-xl border border-outline-variant/20 bg-black">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${draft.showreelYoutubeId}?rel=0`}
                    title="Showreel preview"
                    allow="encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-outline-variant/30 text-sm text-on-surface-variant">
                  Enter a valid YouTube link
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-5 md:p-7">
          <SectionTitle hint="The three points and three behind-the-scenes photos near the bottom of the Home page.">
            Crafting the vision
          </SectionTitle>
          <div className="grid gap-5 lg:grid-cols-3">
            {draft.highlights.map((h, i) => (
              <div key={i} className="space-y-4 rounded-xl border border-outline-variant/20 bg-surface p-4">
                <Field label={`Point ${i + 1} title`}>
                  <TextInput value={h.title} onChange={(e) => setHighlight(i, { title: e.target.value })} />
                </Field>
                <Field label="Icon">
                  <IconPicker value={h.icon} onChange={(v) => setHighlight(i, { icon: v })} />
                </Field>
                <Field label="Text">
                  <TextArea rows={3} value={h.body} onChange={(e) => setHighlight(i, { body: e.target.value })} />
                </Field>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {draft.btsImages.map((src, i) => (
              <div key={i}>
                <Field label={`Behind the scenes ${i + 1}`}>
                  <span />
                </Field>
                <ImageUploader value={src} onChange={(v) => setBts(i, v)} aspect="aspect-[4/5]" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </form>
  );
}
