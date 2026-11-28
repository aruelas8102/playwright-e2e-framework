import { test, expect } from '../../src/fixtures';

const customer = { firstName: 'Ana', lastName: 'Tester', postalCode: '44100' };

test.describe('Checkout', () => {
  test('customer buys two products end to end', { tag: '@smoke' }, async ({
    page,
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await test.step('add products to the cart', async () => {
      await inventoryPage.goto();
      await inventoryPage.addToCart('Sauce Labs Backpack');
      await inventoryPage.addToCart('Sauce Labs Bike Light');
      await expect(header.cartBadge).toHaveText('2');
    });

    const cartPrices = await test.step('review the cart', async () => {
      await header.openCart();
      await expect(cartPage.items).toHaveCount(2);
      return cartPage.getPrices();
    });

    await test.step('enter customer information', async () => {
      await cartPage.checkoutButton.click();
      await checkoutPage.fillCustomerInfo(customer);
    });

    await test.step('item total matches the prices in the cart', async () => {
      // The expected total is calculated from the data, not hard-coded.
      const expected = cartPrices.reduce((sum, price) => sum + price, 0).toFixed(2);
      await expect(checkoutPage.itemTotal).toHaveText(`Item total: $${expected}`);
    });

    await test.step('place the order', async () => {
      await checkoutPage.finishButton.click();
      await expect(checkoutPage.confirmation).toBeVisible();
      await expect(page).toHaveURL(/checkout-complete/);
      await expect(header.cartBadge).toBeHidden();
    });
  });

  const missingFields = [
    { field: 'first name', info: { ...customer, firstName: '' }, error: 'Error: First Name is required' },
    { field: 'last name', info: { ...customer, lastName: '' }, error: 'Error: Last Name is required' },
    { field: 'postal code', info: { ...customer, postalCode: '' }, error: 'Error: Postal Code is required' },
  ];

  for (const { field, info, error } of missingFields) {
    test(`requires the ${field}`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.goto();
      await inventoryPage.addToCart('Sauce Labs Onesie');
      await cartPage.goto();
      await cartPage.checkoutButton.click();

      await checkoutPage.fillCustomerInfo(info);

      await expect(checkoutPage.error).toHaveText(error);
      await expect(checkoutPage.finishButton).toBeHidden();
    });
  }
});
