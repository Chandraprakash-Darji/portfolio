import { plugin as effectUiServer } from '@effect/ui/html/HtmlServerVite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import { content } from './src/lib/content/vite.ts';

// HtmlServerVite renders every page on the server in `vite dev`, and in
// `vite build` prerenders the paths src/entry.server.ts lists into dist/.
export default defineConfig({
  plugins: [
    tailwindcss(),
    content(),
    effectUiServer({ entry: '/src/entry.server.ts' }),
  ],
});
