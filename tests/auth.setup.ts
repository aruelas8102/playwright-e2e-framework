import { test as setup, expect } from '../src/fixtures';
import { env } from '../src/config/env';
import { USERS } from '../src/data/users';
import { STANDARD_USER_STATE } from '../src/config/paths';

/**
 * Signs in once and saves the session. UI tests start already authenticated,
 * which removes a slow, repeated UI login from every test.
 */
setup('sign in as standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.signIn(USERS.standard, env.saucePassword);
  await expect(inventoryPage.title).toHaveText('Products');
  await page.context().storageState({ path: STANDARD_USER_STATE });
});
