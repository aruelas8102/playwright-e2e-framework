import { test, expect } from '../../src/fixtures';

/**
 * Network interception against Playwright's public API-mocking demo,
 * a small app that renders a list of fruits from GET /api/v1/fruits.
 */
const DEMO_URL = 'https://demo.playwright.dev/api-mocking/';
const FRUITS_API = '*/**/api/v1/fruits';

test.describe('Network: mocking and waiting on real responses', () => {
  test('renders exactly what the API returns (mocked response)', async ({ page }) => {
    await page.route(FRUITS_API, route =>
      route.fulfill({ json: [{ id: 1, name: 'Mocked Mango' }, { id: 2, name: 'Mocked Kiwi' }] }),
    );

    await page.goto(DEMO_URL);

    await expect(page.getByRole('listitem')).toHaveText(['Mocked Mango', 'Mocked Kiwi']);
  });

  test('adds an item to the real response (patched response)', async ({ page }) => {
    await page.route(FRUITS_API, async route => {
      const response = await route.fetch();
      const fruits = (await response.json()) as { id: number; name: string }[];
      fruits.push({ id: 999, name: 'Playwright Fruit' });
      await route.fulfill({ response, json: fruits });
    });

    await page.goto(DEMO_URL);

    await expect(page.getByText('Playwright Fruit', { exact: true })).toBeVisible();
    await expect(page.getByText('Strawberry', { exact: true })).toBeVisible();
  });

  test('UI shows every item from the API (wait for the response, not a timer)', async ({ page }) => {
    // Start waiting BEFORE the navigation that triggers the call.
    const responsePromise = page.waitForResponse(
      res => res.url().includes('/api/v1/fruits') && res.request().method() === 'GET',
    );
    await page.goto(DEMO_URL);
    const response = await responsePromise;

    expect(response.status()).toBe(200);
    const fruits = (await response.json()) as { name: string }[];
    await expect(page.getByRole('listitem')).toHaveText(fruits.map(f => f.name));
  });

  test('renders an empty list when the API returns no data', async ({ page }) => {
    await page.route(FRUITS_API, route => route.fulfill({ json: [] }));
    await page.goto(DEMO_URL);

    await expect(page.getByRole('heading', { name: 'Render a List of Fruits' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(0);
  });
});
