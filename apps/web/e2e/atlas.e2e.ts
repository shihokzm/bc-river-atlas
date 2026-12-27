import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const HOUR = 3_600_000;

// Made-up readings. The real API is never called.
async function answerApi(page: Page) {
  await page.route('http://api.test/**', (route) => {
    const [, , station, kind] = new URL(route.request().url()).pathname.split(
      '/',
    );
    const now = Date.now();
    const body = {
      latest: {
        observedAt: new Date(now).toISOString(),
        level: 1.4,
        discharge: 15,
        levelSymbol: null,
        dischargeSymbol: null,
      },
      range: {
        points: Array.from({ length: 721 }, (_, i) => ({
          observedAt: new Date(now - (720 - i) * HOUR).toISOString(),
          level: 1.5 + Math.sin(i / 90) * 0.3,
          discharge: 9 + i / 100,
        })),
      },
      species: {
        species: ['Chum', 'Coho'].map((species) => ({
          species,
          latestCountedYear: 2024,
        })),
      },
    }[kind!];
    return route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: { stationNumber: station, ...body },
    });
  });
}

const river = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Rivers' })
    .getByRole('button', { name });
const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name });

async function expectNoProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`),
  ).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await answerApi(page);
  await page.goto('/');
});

test('the keyboard is never lost on the way through a river', async ({
  page,
}) => {
  await river(page, 'Nanaimo River').press('Enter');
  await expect(title(page, 'Nanaimo River')).toBeFocused();

  const trends = page.getByRole('button', { name: '30-day trends' });
  await trends.press('Enter');
  await expect(
    page.getByRole('region', { name: 'River trends' }),
  ).toBeFocused();
  await page.getByRole('button', { name: 'Close chart' }).press('Enter');
  await expect(trends).toBeFocused();

  const dive = page.getByRole('button', { name: /explore underwater/ });
  await dive.press('Enter');
  await expect(page.getByRole('region', { name: 'Salmon' })).toBeFocused();
  await page.getByRole('button', { name: 'Hide salmon' }).press('Enter');
  await expect(
    page.getByRole('button', { name: 'Salmon', exact: true }),
  ).toBeFocused();
  await page.getByRole('button', { name: 'Back to surface' }).press('Enter');
  await expect(dive).toBeFocused();

  await page.getByRole('button', { name: 'Back to map' }).press('Enter');
  await expect(river(page, 'Nanaimo River')).toBeFocused();
});

test("the browser's back button and a reload keep the place", async ({
  page,
}) => {
  await river(page, 'Capilano River').click();
  await expect(page).toHaveURL(/#capilano$/);
  await page.reload();
  await expect(title(page, 'Capilano River')).toBeVisible();
  await page.goBack();
  await expect(river(page, 'Capilano River')).toBeFocused();
});

test('the numbers of the chart are also a table', async ({ page }) => {
  await river(page, 'Cowichan River').click();
  await page.getByRole('button', { name: '30-day trends' }).click();
  await page.getByText('Data table').click();
  await expect(
    page.getByRole('columnheader', { name: 'Highest (m)' }),
  ).toBeVisible();
  await page.getByText('24h').click();
  await expect(page.getByRole('row')).toHaveCount(26);
});

for (const mode of ['Standard', 'Kids'])
  for (const theme of ['day', 'night'])
    test(`axe finds no problems: ${mode}, ${theme}`, async ({ page }) => {
      const other = page.getByRole('button', { name: `Switch to ${theme}` });
      if (await other.isVisible()) await other.click();
      if (mode === 'Kids')
        await page.getByRole('switch', { name: 'Kids mode' }).click();
      await expect(river(page, 'Cowichan River')).toBeVisible();
      await expectNoProblems(page);

      await page.getByRole('button', { name: 'About' }).click();
      await expectNoProblems(page);
      await page.keyboard.press('Escape');

      await river(page, 'Cowichan River').click();
      await page.getByRole('button', { name: /30-day trends|Compare/ }).click();
      await expect(
        page.getByRole('region', { name: 'River trends' }),
      ).toBeVisible();
      await expectNoProblems(page);
      await page.getByRole('button', { name: 'Close chart' }).click();

      await page
        .getByRole('button', { name: /explore underwater|meet the salmon/ })
        .click();
      await expect(
        page.getByRole('region', { name: 'Salmon', exact: true }),
      ).toBeVisible();
      await expectNoProblems(page);
    });

for (const [width, height] of [
  [320, 568],
  [568, 320],
  [320, 256],
])
  test(`every river can be reached at ${width} x ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: width!, height: height! });
    for (const name of ['Capilano River', 'Cowichan River']) {
      await river(page, name).click();
      await expect(title(page, name)).toBeVisible();
      await page.goBack();
    }
  });
