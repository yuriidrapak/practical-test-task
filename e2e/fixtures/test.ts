import { test as base } from './authentication';
import type { CustomerDetails } from '../data/checkout-data';
import { CartPage } from '../pages/cart-page';
import { CheckoutInformationPage } from '../pages/checkout-information-page';
import { CheckoutOverviewPage } from '../pages/checkout-overview-page';
import { InventoryPage } from '../pages/inventory-page';

interface PageFixtures {
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
}

export const test = base.extend<PageFixtures>({
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInformationPage: async ({ page, accountRole }, use, testInfo) => {
    const reportKnownDefect = (expected: CustomerDetails, actual: CustomerDetails) => {
      if (
        accountRole !== 'problem' ||
        actual.lastName !== '' ||
        actual.firstName !== expected.lastName
      ) {
        return;
      }

      const details =
        '[SD-001] Checkout is blocked: Last Name updates First Name. ' +
        `Expected Last Name="${expected.lastName}"; ` +
        `actual Last Name="${actual.lastName}" and First Name="${actual.firstName}".`;

      console.error(details);
      testInfo.annotations.push({ type: 'known-defect', description: details });
    };

    await use(new CheckoutInformationPage(page, reportKnownDefect));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
});

export { expect } from '@playwright/test';
