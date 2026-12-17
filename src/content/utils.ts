export const TOKEN_STORAGE_KEY = 'mihret-admin-token';

/** Fired on `contentEvents` after any successful write, so open views can refresh. */
export const contentEvents = new EventTarget();
export const notifyContentChanged = () => contentEvents.dispatchEvent(new Event('change'));

/** Fired on `contentEvents` when the server rejects the stored token (expired, password changed, account removed). */
export const notifySessionExpired = () => contentEvents.dispatchEvent(new Event('session-expired'));

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function byOrder<T extends { order: number }>(a: T, b: T) {
  return a.order - b.order;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

/** Resize an image in the browser so mock uploads stay small. */
export async function fileToDataUrl(file: File, maxSize = 1920): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') return raw;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not read image'));
    el.src = raw;
  });
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.85);
}
