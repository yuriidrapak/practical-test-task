import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CartItems } from '../components/cart-items';
import type { CartItem } from '../data/checkout-data';

export class CartPage {
  private readonly items: CartItems;

  constructor(private readonly page: Page) {
    this.items = new CartItems(page);
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/\/cart\.html$/);
    await expect(this.page.getByTestId('title')).toHaveText('Your Cart');
  }

  async assertItems(expectedItems: readonly CartItem[]) {
    await this.items.assertItems(expectedItems);
  }

  async assertCartBadgeCount(expectedCount: number) {
    const badge = this.page.getByTestId('shopping-cart-badge');

    if (expectedCount === 0) {
      await expect(badge).toHaveCount(0);
      return;
    }

    await expect(badge).toHaveText(String(expectedCount));
  }

  async clickOnRemoveItem(productName: string) {
    await this.page
      .getByTestId('inventory-item')
      .filter({
        has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
      })
      .getByRole('button', { name: 'Remove', exact: true })
      .click();
  }

  async clickOnCheckout() {
    await this.page.getByRole('button', { name: 'Checkout', exact: true }).click();
  }

  async clickOnContinueShopping() {
    await this.page.getByRole('button', { name: 'Continue Shopping', exact: true }).click();
  }
}
