/* Writes the frontend's current content (src/data via buildSeed) to
   admin/src/database/seeds/seed.json. Run from the admin folder:
     npm run seed:export                                              */
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { buildSeed } from '../../src/content/seed';

const out = resolve('admin/src/database/seeds/seed.json');
const seed = buildSeed();
writeFileSync(out, JSON.stringify({ ...seed, messages: [] }, null, 2) + '\n');
console.log(`Wrote ${out}`);
