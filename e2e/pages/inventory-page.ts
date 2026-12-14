import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { CartItem } from '../data/checkout-data';
import { parseMoneyToCents } from '../support/money';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/inventory.html');
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.page.getByTestId('inventory-list')).toBeVisible();
  }

  async assertCartEmpty() {
    await expect(this.page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  }

  async addProductsToCart(productNames: readonly string[]): Promise<CartItem[]> {
    const items: CartItem[] = [];

    for (const name of productNames) {
      const priceInCents = await this.getProductPrice(name);
      await this.clickOnAddToCart(name);
      items.push({ name, priceInCents, quantity: 1 });
    }

    return items;
  }

  async clickOnAddToCart(productName: string) {
    await this.getProduct(productName)
      .getByRole('button', { name: 'Add to cart', exact: true })
      .click();
  }

  async clickOnCart() {
    await this.page.getByTestId('shopping-cart-link').click();
  }

  private async getProductPrice(productName: string): Promise<number> {
    return parseMoneyToCents(
      await this.getProduct(productName).getByTestId('inventory-item-price').innerText(),
    );
  }

  private getProduct(name: string) {
    return this.page.getByTestId('inventory-item').filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }
}
