import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CartItems } from '../components/cart-items';
import type { CartItem, CheckoutTotals } from '../data/checkout-data';
import { parseMoneyToCents } from '../support/money';

export class CheckoutOverviewPage {
  private readonly items: CartItems;

  constructor(private readonly page: Page) {
    this.items = new CartItems(page);
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(this.page.getByTestId('title')).toHaveText('Checkout: Overview');
  }

  async assertItems(expectedItems: readonly CartItem[]) {
    await this.items.assertItems(expectedItems);
  }

  async assertTotals(expected: CheckoutTotals) {
    expect(await this.readTotals()).toEqual(expected);
  }

  private async readTotals(): Promise<CheckoutTotals> {
    return {
      itemTotalInCents: parseMoneyToCents(
        await this.page.getByTestId('subtotal-label').innerText(),
      ),
      taxInCents: parseMoneyToCents(await this.page.getByTestId('tax-label').innerText()),
      totalInCents: parseMoneyToCents(await this.page.getByTestId('total-label').innerText()),
    };
  }
}
