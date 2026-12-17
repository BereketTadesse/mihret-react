// Runs after `vite build`: writes a compressed WebP copy next to every PNG/JPG in dist/
// (e.g. "BTS 4.png" -> "BTS 4.png.webp"). public/.htaccess serves the .webp copy to browsers
// that support it, so image links in the database and the code stay unchanged.
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const DIST = new URL('../dist/', import.meta.url).pathname;
const MAX_WIDTH = 1920;

async function* images(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* images(path);
    else if (/\.(png|jpe?g)$/i.test(entry.name)) yield path;
  }
}

let before = 0;
let after = 0;
let count = 0;
for await (const file of images(DIST)) {
  const original = (await stat(file)).size;
  const out = `${file}.webp`;
  const info = await sharp(file)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 75, effort: 5 })
    .toFile(out);
  if (info.size >= original) {
    // Not worth it: keep serving the original.
    const { unlink } = await import('node:fs/promises');
    await unlink(out);
    continue;
  }
  before += original;
  after += info.size;
  count++;
}
const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(`optimize-images: ${count} WebP copies, ${mb(before)} MB -> ${mb(after)} MB`);
