import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const HOUR = 3_600_000;
const SALMON = ['Chinook', 'Chum', 'Coho', 'Pink', 'Sockeye'];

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
        species: SALMON.map((species) => ({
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

test('a click on the background closes the About dialog', async ({ page }) => {
  const about = page.getByRole('button', { name: 'About' });
  await about.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await expect(dialog.getByRole('link', { name: /Portfolio/ })).toHaveAttribute(
    'href',
    'https://shihokazama.vercel.app/',
  );

  // A click in the panel keeps it open, and so does a drag out of it.
  const heading = dialog.getByRole('heading').first();
  await heading.click();
  await heading.hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(dialog).toBeVisible();

  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
  await expect(about).toBeFocused();
});

/** The two parts do not touch, not even at an edge. */
async function expectApart(a: Locator, b: Locator) {
  const [one, two] = await Promise.all([a.boundingBox(), b.boundingBox()]);
  const apart =
    one !== null &&
    two !== null &&
    (one.x + one.width <= two.x ||
      two.x + two.width <= one.x ||
      one.y + one.height <= two.y ||
      two.y + two.height <= one.y);
  expect(apart, JSON.stringify([one, two])).toBe(true);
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
  // The list is still hidden, but the names must be there to go back to one.
  await expect(page.locator('[data-map-problem]')).toBeAttached();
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
      // axe must not measure a colour that is still changing.
      await page.emulateMedia({ reducedMotion: 'reduce' });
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

/**
 * Playwright only clicks what a visitor can reach: a button under another part
 * of the screen, or outside it, fails the test.
 */
async function expectNothingCovered(page: Page, mode: string) {
  if (mode === 'kids')
    await page.getByRole('switch', { name: 'Kids mode' }).click();
  await river(page, 'Capilano River').click();
  await expect(title(page, 'Capilano River')).toBeVisible();

  const card = page.getByRole('region', { name: 'Latest observation' });
  await card.getByText('Water level').click({ trial: true });
  const back = page.getByRole('button', { name: 'Back to map' });
  await expectApart(card, back);
  await card.getByRole('button').click();
  const chart = page.getByRole('region', { name: 'River trends' });
  await chart.getByText('Flow rate', { exact: true }).click();
  await chart.getByRole('button', { name: 'Close chart' }).click();

  await page
    .getByRole('button', { name: /explore underwater|meet the salmon/ })
    .click();
  const salmon = page.getByRole('region', { name: 'Salmon', exact: true });
  const heading = salmon.getByRole('heading', { level: 2 });
  const up = page.getByRole('button', { name: 'Back to surface' });
  await heading.click({ trial: true });
  for (const name of SALMON) {
    const fish = salmon.getByRole('button', { name: new RegExp(name) });
    // The first one is chosen at the start. A second click turns it off.
    if ((await fish.getAttribute('aria-pressed')) === 'false')
      await fish.click();
    await expect(fish).toHaveAttribute('aria-pressed', 'true');
    // Kids: the text under the stamps changes, and with it the height.
    await expectApart(salmon, up);
    await expectApart(salmon, back);
  }
  await up.click();
  await expect(card).toBeVisible();

  await back.click();
  await expect(river(page, 'Cowichan River')).toBeVisible();
}

const SCREENS = [
  [320, 568],
  [360, 640],
  [390, 844],
  [320, 256],
  [500, 300],
  [568, 320],
  [640, 360],
  [844, 390],
] as const;

for (const mode of ['standard', 'kids'])
  for (const [width, height] of SCREENS)
    test(`nothing is covered at ${width} x ${height}: ${mode}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await expectNothingCovered(page, mode);
    });

// The size of the text differs between computers, and visitors can change it.
for (const [width, height] of [
  [320, 568],
  [568, 320],
  [768, 1024],
  [1024, 700],
] as const) {
  test(`nothing is covered without the web fonts at ${width} x ${height}`, async ({
    page,
  }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    await page.setViewportSize({ width, height });
    await page.reload();
    await expectNothingCovered(page, 'kids');
  });

  test(`nothing is covered with wide text at ${width} x ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    // The text spacing of WCAG 1.4.12.
    await page.addStyleTag({
      content:
        '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
    });
    await expectNothingCovered(page, 'kids');
  });
}
