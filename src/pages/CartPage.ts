import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '../utils/sorting';

export class CartPage {
  readonly items: Locator;
  readonly itemPrices: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  async getPrices(): Promise<number[]> {
    await expect(this.itemPrices.first()).toBeVisible();
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }
}
