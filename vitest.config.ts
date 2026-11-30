import { defineConfig } from 'vitest/config';

// The app's vite.config.ts is left out: it renders pages on a server, which
// tests don't need. Components are tested as Stories, with no DOM.
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'] },
});
