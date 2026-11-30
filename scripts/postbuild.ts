// Runs after `vite build`: writes the non-HTML files (feeds, sitemaps, search
// index, `.md` pages) next to the prerendered pages in dist/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { endpoints } from '../src/lib/endpoints.ts';

const dist = resolve(import.meta.dirname, '../dist');

const files = endpoints();
for (const file of files) {
  const target = join(dist, file.path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, file.body);
}
console.log(`postbuild: wrote ${files.length} files`);

const { writeOgImages } = await import('./og.ts');
console.log(`postbuild: wrote ${await writeOgImages(dist)} og images`);
