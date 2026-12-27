import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    // src/lib/api.ts needs an address. The tests never call it.
    env: { NEXT_PUBLIC_API_BASE_URL: 'http://api.test' },
  },
});
