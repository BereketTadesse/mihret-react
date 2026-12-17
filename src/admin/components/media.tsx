import { useRef, useState, type DragEvent } from 'react';
import { api } from '../../content/api';
import { useFeedback } from '../feedback/feedbackContext';
import { Button, Icon, IconButton, Spinner, TextInput } from './ui';

function useUpload() {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const upload = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length < files.length) toast('Only image files can be added', 'error');
    if (!images.length) return [];
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of images) urls.push(await api.uploadFile(f));
      return urls;
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Upload failed', 'error');
      return [];
    } finally {
      setBusy(false);
    }
  };
  return { busy, upload };
}

function useDropZone(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    props: {
      onDragOver: (e: DragEvent) => {
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      },
    },
  };
}

/** Single image: upload, replace, remove, or paste a URL / site path. */
export function ImageUploader({
  value,
  onChange,
  aspect = 'aspect-video',
  fit = 'cover',
  invalid,
}: {
  value: string;
  onChange: (url: string) => void;
  aspect?: string;
  fit?: 'cover' | 'contain';
  invalid?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, upload } = useUpload();
  const [showUrl, setShowUrl] = useState(false);
  const drop = useDropZone(async (files) => {
    const [url] = await upload(files.slice(0, 1));
    if (url) onChange(url);
  });

  return (
    <div>
      <div
        {...drop.props}
        className={`group relative ${aspect} w-full overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
          drop.over ? 'border-primary bg-primary/5' : invalid ? 'border-error/60' : 'border-outline-variant/30'
        } bg-surface`}
      >
        {value ? (
          <>
            <img src={value} alt="" className={`h-full w-full ${fit === 'contain' ? 'object-contain p-3' : 'object-cover'}`} />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <Button size="sm" variant="secondary" icon="upload" onClick={() => input.current?.click()}>
                Replace
              </Button>
              <Button size="sm" variant="danger" icon="delete" className="bg-surface" onClick={() => onChange('')}>
                Remove
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-on-surface-variant hover:text-primary"
          >
            <Icon name="add_photo_alternate" className="text-3xl" />
            <span className="text-xs font-bold uppercase tracking-[0.14em]">Upload or drop image</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Spinner />
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const [url] = await upload(Array.from(e.target.files ?? []).slice(0, 1));
          if (url) onChange(url);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => setShowUrl((s) => !s)}
        className="mt-2 text-[11px] font-semibold text-on-surface-variant hover:text-primary"
      >
        {showUrl ? 'Hide link field' : 'Or use an image link'}
      </button>
      {showUrl && (
        <TextInput
          className="mt-2"
          placeholder="https://… or /folder/image.png"
          value={value.startsWith('data:') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

/** Several images: add (multi-select or drop), reorder, set cover, delete. */
export function GalleryEditor({
  value,
  onChange,
  invalid,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  invalid?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, upload } = useUpload();
  const add = async (files: File[]) => {
    const urls = await upload(files);
    if (urls.length) onChange([...value, ...urls]);
  };
  const drop = useDropZone(add);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div {...drop.props}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((src, i) => (
          <div
            key={`${i}-${src.slice(-24)}`}
            className={`group relative aspect-video overflow-hidden rounded-xl border bg-black ${
              i === 0 ? 'border-primary ring-2 ring-primary/30' : 'border-outline-variant/20'
            }`}
          >
            <img src={src} alt={`Image ${i + 1}`} className="h-full w-full object-contain" />
            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-on-primary">
                Cover
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 to-transparent px-1 pb-1 pt-6 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
              <div className="flex">
                <IconButton icon="chevron_left" label="Move left" className="text-white" disabled={i === 0} onClick={() => move(i, i - 1)} />
                <IconButton icon="chevron_right" label="Move right" className="text-white" disabled={i === value.length - 1} onClick={() => move(i, i + 1)} />
              </div>
              <div className="flex">
                {i !== 0 && <IconButton icon="star" label="Make cover" className="text-white" onClick={() => move(i, 0)} />}
                <IconButton icon="delete" label="Remove image" danger className="text-white" onClick={() => onChange(value.filter((_, j) => j !== i))} />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`flex aspect-video flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-on-surface-variant transition-colors hover:border-primary hover:text-primary ${
            drop.over ? 'border-primary bg-primary/5 text-primary' : invalid ? 'border-error/60' : 'border-outline-variant/30'
          }`}
        >
          {busy ? <Spinner /> : <Icon name="add_photo_alternate" className="text-2xl" />}
          <span className="text-[10px] font-bold uppercase tracking-[0.14em]">{busy ? 'Uploading…' : 'Add images'}</span>
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          add(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
    </div>
  );
}
