import { test } from '../fixtures/test';
import { checkoutData } from '../data/checkout-data';
import { calculateCheckoutTotals } from '../support/money';

test(
  'UI-001: Verify checkout totals for two products',
  { tag: '@regression' },
  async ({
    accountRole,
    loginUI,
    inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    const { productNames, customer, taxRateBasisPoints } = checkoutData;

    await test.step(`Sign in as the ${accountRole} user and check the starting state`, async () => {
      await loginUI(accountRole);
      await inventoryPage.assertLoaded();
      await inventoryPage.assertCartEmpty();
    });

    const selectedItems = await test.step('Add two products and check the cart', async () => {
      const items = await inventoryPage.addProductsToCart(productNames);

      await inventoryPage.clickOnCart();
      await cartPage.assertLoaded();
      await cartPage.assertItems(items);
      return items;
    });

    await test.step('Enter the customer details and continue to the overview', async () => {
      await cartPage.clickOnCheckout();
      await checkoutInformationPage.assertLoaded();
      await checkoutInformationPage.fillFirstNameField(customer.firstName);
      await checkoutInformationPage.fillLastNameField(customer.lastName);
      await checkoutInformationPage.fillPostalCodeField(customer.postalCode);
      await checkoutInformationPage.assertCustomerDetails(customer);
      await checkoutInformationPage.clickOnContinue();
    });

    await test.step('Check the overview items, tax and total', async () => {
      const expectedTotals = calculateCheckoutTotals(selectedItems, taxRateBasisPoints);

      await checkoutOverviewPage.assertLoaded();
      await checkoutOverviewPage.assertItems(selectedItems);
      await checkoutOverviewPage.assertTotals(expectedTotals);
    });
  },
);
