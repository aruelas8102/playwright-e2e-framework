import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { USERS } from '../../src/data/users';

// These tests are about signing in, so they start without the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Sign in', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('valid user lands on the product list', { tag: '@smoke' }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.signIn(USERS.standard, env.saucePassword);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  const invalidAttempts = [
    { case: 'empty username', username: '', password: 'any', error: 'Epic sadface: Username is required' },
    { case: 'empty password', username: USERS.standard, password: '', error: 'Epic sadface: Password is required' },
    {
      case: 'wrong password',
      username: USERS.standard,
      password: 'wrong-password',
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
  ];

  for (const attempt of invalidAttempts) {
    test(`shows an error for ${attempt.case}`, async ({ page, loginPage }) => {
      await loginPage.signIn(attempt.username, attempt.password);

      await expect(loginPage.error).toHaveText(attempt.error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('password field hides what the user types', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });
});
