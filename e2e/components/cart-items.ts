import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type { CartItem } from '../data/checkout-data';
import { parseMoneyToCents } from '../support/money';

export class CartItems {
  private readonly rows: Locator;

  constructor(page: Page) {
    this.rows = page.getByTestId('inventory-item');
  }

  async assertItems(expectedItems: readonly CartItem[]) {
    await expect(this.rows).toHaveCount(expectedItems.length);
    expect(await this.read()).toEqual(expectedItems);
  }

  private async read(): Promise<CartItem[]> {
    const rows = await this.rows.all();

    return Promise.all(
      rows.map(async (row) => ({
        name: await row.getByTestId('inventory-item-name').innerText(),
        priceInCents: parseMoneyToCents(await row.getByTestId('inventory-item-price').innerText()),
        quantity: Number(await row.getByTestId('item-quantity').innerText()),
      })),
    );
  }
}
