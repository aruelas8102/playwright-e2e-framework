import { test, expect } from '../../src/fixtures';
import type { SortOption } from '../../src/pages/InventoryPage';
import { isSorted, type SortDirection } from '../../src/utils/sorting';

test.describe('Product list', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  const sortCases: { option: SortOption; field: 'price' | 'name'; direction: SortDirection; label: string }[] = [
    { option: 'lohi', field: 'price', direction: 'asc', label: 'price, low to high' },
    { option: 'hilo', field: 'price', direction: 'desc', label: 'price, high to low' },
    { option: 'az', field: 'name', direction: 'asc', label: 'name, A to Z' },
    { option: 'za', field: 'name', direction: 'desc', label: 'name, Z to A' },
  ];

  for (const { option, field, direction, label } of sortCases) {
    test(`sorts by ${label}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const values: (number | string)[] =
        field === 'price' ? await inventoryPage.getPrices() : await inventoryPage.getNames();
      expect(values).toHaveLength(6);
      expect(isSorted(values, direction), `values: ${values.join(', ')}`).toBe(true);
    });
  }

  test('adding and removing products updates the cart badge', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(header.cartBadge).toHaveText('1');

    await inventoryPage.addToCart('Sauce Labs Onesie');
    await expect(header.cartBadge).toHaveText('2');

    await inventoryPage.product('Sauce Labs Backpack').getByRole('button', { name: 'Remove' }).click();
    await expect(header.cartBadge).toHaveText('1');
  });

  test('every product shows a name, a price and an image', async ({ inventoryPage }) => {
    const count = await inventoryPage.items.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const item = inventoryPage.items.nth(i);
      await expect.soft(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect.soft(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect.soft(item.getByRole('img')).toBeVisible();
    }
  });
});
