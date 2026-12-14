import { test } from '../fixtures/test';
import { checkoutData } from '../data/checkout-data';
import { calculateCheckoutTotals } from '../support/money';

test(
  'UI-002: Verify removing a product updates the cart and checkout totals',
  { tag: '@regression' },
  async ({ loginUI, inventoryPage, cartPage, checkoutInformationPage, checkoutOverviewPage }) => {
    const { productNames, customer, taxRateBasisPoints } = checkoutData;
    const [productToRemove] = productNames;

    await test.step('Sign in as the standard user and check the starting state', async () => {
      await loginUI('standard');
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

    const remainingItems = await test.step('Remove one product and check the cart', async () => {
      const remainingItems = selectedItems.filter((item) => item.name !== productToRemove);

      await cartPage.clickOnRemoveItem(productToRemove);
      await cartPage.assertItems(remainingItems);
      await cartPage.assertCartBadgeCount(remainingItems.length);
      return remainingItems;
    });

    await test.step('Enter customer details and continue to the overview', async () => {
      await cartPage.clickOnCheckout();
      await checkoutInformationPage.assertLoaded();
      await checkoutInformationPage.fillFirstNameField(customer.firstName);
      await checkoutInformationPage.fillLastNameField(customer.lastName);
      await checkoutInformationPage.fillPostalCodeField(customer.postalCode);
      await checkoutInformationPage.assertCustomerDetails(customer);
      await checkoutInformationPage.clickOnContinue();
    });

    await test.step('Check that only the remaining product contributes to the totals', async () => {
      const expectedTotals = calculateCheckoutTotals(remainingItems, taxRateBasisPoints);

      await checkoutOverviewPage.assertLoaded();
      await checkoutOverviewPage.assertItems(remainingItems);
      await checkoutOverviewPage.assertTotals(expectedTotals);
    });
  },
);

test(
  'UI-008: Verify removing the final product empties the cart',
  { tag: '@regression' },
  async ({ loginUI, inventoryPage, cartPage }) => {
    const [productName] = checkoutData.productNames;

    await test.step('Sign in as the standard user and check the starting state', async () => {
      await loginUI('standard');
      await inventoryPage.assertLoaded();
      await inventoryPage.assertCartEmpty();
    });

    await test.step('Add one product and check the cart', async () => {
      const selectedItems = await inventoryPage.addProductsToCart([productName]);

      await inventoryPage.clickOnCart();
      await cartPage.assertLoaded();
      await cartPage.assertItems(selectedItems);
      await cartPage.assertCartBadgeCount(1);
    });

    await test.step('Remove the final product and check that the cart badge disappears', async () => {
      await cartPage.clickOnRemoveItem(productName);
      await cartPage.assertItems([]);
      await cartPage.assertCartBadgeCount(0);
    });
  },
);

test(
  'UI-009: Verify cart contents remain when continuing shopping',
  { tag: '@regression' },
  async ({ loginUI, inventoryPage, cartPage }) => {
    const { productNames } = checkoutData;

    await test.step('Sign in as the standard user and check the starting state', async () => {
      await loginUI('standard');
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

    await test.step('Continue shopping and return to the same cart', async () => {
      await cartPage.clickOnContinueShopping();
      await inventoryPage.assertLoaded();
      await inventoryPage.clickOnCart();
      await cartPage.assertLoaded();
      await cartPage.assertItems(selectedItems);
      await cartPage.assertCartBadgeCount(selectedItems.length);
    });
  },
);
