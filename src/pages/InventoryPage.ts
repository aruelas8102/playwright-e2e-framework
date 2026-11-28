import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '../utils/sorting';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  /** The product card that contains this name. Filtering keeps the locator readable and strict. */
  product(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  async addToCart(name: string): Promise<void> {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async getNames(): Promise<string[]> {
    // allTextContents() does not wait, so first wait for the list to render.
    await expect(this.itemNames.first()).toBeVisible();
    return this.itemNames.allTextContents();
  }

  async getPrices(): Promise<number[]> {
    await expect(this.itemPrices.first()).toBeVisible();
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }
}
