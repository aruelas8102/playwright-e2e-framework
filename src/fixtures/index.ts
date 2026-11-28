import { test as base } from '@playwright/test';
import { BookingClient, type CreatedBooking } from '../api/BookingClient';
import { env } from '../config/env';
import { buildBooking } from '../data/bookingFactory';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { Header } from '../pages/components/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  header: Header;
};

type ApiFixtures = {
  bookingClient: BookingClient;
  authToken: string;
  /** A fresh booking created through the API for this test only, deleted afterwards. */
  booking: CreatedBooking;
};

export const test = base.extend<UiFixtures & ApiFixtures>({
  // Page objects are injected, so tests only ask for what they use.
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  header: async ({ page }, use) => use(new Header(page)),

  bookingClient: async ({ request }, use) => use(new BookingClient(request)),

  authToken: async ({ bookingClient }, use) => {
    await use(await bookingClient.createToken(env.bookerUsername, env.bookerPassword));
  },

  booking: async ({ bookingClient, authToken }, use) => {
    const created = await bookingClient.create(buildBooking());
    await use(created);
    // Cleanup runs even when the test fails. A test may already have deleted it, so ignore the status.
    await bookingClient.delete(created.bookingid, authToken);
  },
});

export { expect } from '@playwright/test';
