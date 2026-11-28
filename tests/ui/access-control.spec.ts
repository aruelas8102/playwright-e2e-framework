import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { ACCESS_MATRIX } from '../../src/data/users';

test.describe('Access control', () => {
  test.describe('access matrix by account', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    // One test per row of the matrix. Adding an account to ACCESS_MATRIX adds a test.
    for (const account of ACCESS_MATRIX) {
      test(`${account.username} (${account.note}) ${account.canSignIn ? 'can' : 'cannot'} sign in`, async ({
        page,
        loginPage,
        inventoryPage,
      }) => {
        await loginPage.goto();
        await loginPage.signIn(account.username, env.saucePassword);

        if (account.canSignIn) {
          // performance_glitch_user takes several seconds to sign in.
          // We wait for the real outcome with a longer timeout instead of adding a sleep.
          await expect(page).toHaveURL(/\/inventory\.html$/, { timeout: 15_000 });
          await expect(inventoryPage.title).toHaveText('Products');
        } else {
          await expect(loginPage.error).toHaveText(account.expectedError!);
          await expect(page).not.toHaveURL(/inventory/);
        }
      });
    }
  });

  test.describe('protected pages', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    for (const path of ['/inventory.html', '/cart.html', '/checkout-step-one.html']) {
      test(`${path} redirects anonymous visitors to sign in`, async ({ page, loginPage }) => {
        await page.goto(path);

        await expect(loginPage.signInButton).toBeVisible();
        await expect(loginPage.error).toHaveText(
          `Epic sadface: You can only access '${path}' when you are logged in.`,
        );
      });
    }
  });

  test('signing out ends the session', async ({ page, inventoryPage, header, loginPage }) => {
    await inventoryPage.goto();
    await header.signOut();

    await expect(loginPage.signInButton).toBeVisible();
    await page.goto('/inventory.html'); // the back door must be closed too
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
