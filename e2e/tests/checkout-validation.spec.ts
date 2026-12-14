import { test } from '../fixtures/test';
import { checkoutData, checkoutValidationCases } from '../data/checkout-data';
import { calculateCheckoutTotals } from '../support/money';

for (const scenario of checkoutValidationCases) {
  test(
    `${scenario.id}: Verify checkout rejects ${scenario.description}`,
    { tag: ['@regression', '@negative'] },
    async ({ loginUI, inventoryPage, cartPage, checkoutInformationPage }) => {
      const { productNames } = checkoutData;
      const { customer, errorMessage } = scenario;

      await test.step('Sign in as the standard user and check the starting state', async () => {
        await loginUI('standard');
        await inventoryPage.assertLoaded();
        await inventoryPage.assertCartEmpty();
      });

      await test.step('Add two products and open checkout', async () => {
        const selectedItems = await inventoryPage.addProductsToCart(productNames);

        await inventoryPage.clickOnCart();
        await cartPage.assertLoaded();
        await cartPage.assertItems(selectedItems);
        await cartPage.clickOnCheckout();
        await checkoutInformationPage.assertLoaded();
      });

      await test.step('Enter incomplete customer details and try to continue', async () => {
        await checkoutInformationPage.fillFirstNameField(customer.firstName);
        await checkoutInformationPage.fillLastNameField(customer.lastName);
        await checkoutInformationPage.fillPostalCodeField(customer.postalCode);
        await checkoutInformationPage.assertCustomerDetails(customer);
        await checkoutInformationPage.clickOnContinue();
      });

      await test.step('Check the validation error and stay on the customer details page', async () => {
        await checkoutInformationPage.assertValidationError(errorMessage);
        await checkoutInformationPage.assertLoaded();
      });
    },
  );
}

test(
  'UI-007: Verify checkout continues after correcting a missing last name',
  { tag: '@regression' },
  async ({ loginUI, inventoryPage, cartPage, checkoutInformationPage, checkoutOverviewPage }) => {
    const { productNames, customer, taxRateBasisPoints } = checkoutData;

    await test.step('Sign in as the standard user and check the starting state', async () => {
      await loginUI('standard');
      await inventoryPage.assertLoaded();
      await inventoryPage.assertCartEmpty();
    });

    const selectedItems = await test.step('Add two products and open checkout', async () => {
      const items = await inventoryPage.addProductsToCart(productNames);

      await inventoryPage.clickOnCart();
      await cartPage.assertLoaded();
      await cartPage.assertItems(items);
      await cartPage.clickOnCheckout();
      await checkoutInformationPage.assertLoaded();
      return items;
    });

    await test.step('Submit customer details with Last Name empty', async () => {
      await checkoutInformationPage.fillFirstNameField(customer.firstName);
      await checkoutInformationPage.fillLastNameField('');
      await checkoutInformationPage.fillPostalCodeField(customer.postalCode);
      await checkoutInformationPage.clickOnContinue();
      await checkoutInformationPage.assertValidationError('Error: Last Name is required');
      await checkoutInformationPage.assertLoaded();
    });

    await test.step('Correct Last Name and continue without re-entering the other fields', async () => {
      await checkoutInformationPage.fillLastNameField(customer.lastName);
      await checkoutInformationPage.assertCustomerDetails(customer);
      await checkoutInformationPage.clickOnContinue();
    });

    await test.step('Check that the selected items and calculated totals are preserved', async () => {
      const expectedTotals = calculateCheckoutTotals(selectedItems, taxRateBasisPoints);

      await checkoutOverviewPage.assertLoaded();
      await checkoutOverviewPage.assertItems(selectedItems);
      await checkoutOverviewPage.assertTotals(expectedTotals);
    });
  },
);
