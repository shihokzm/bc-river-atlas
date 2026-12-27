import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

// Without a Mapbox token the app shows the rivers as a list. That way the tests
// need no key, and they check the way in for a browser without WebGL.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_API_BASE_URL: 'http://api.test',
      NEXT_PUBLIC_MAPBOX_TOKEN: '',
    },
  },
});
