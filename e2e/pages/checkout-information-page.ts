import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type { CustomerDetails } from '../data/checkout-data';

type CustomerDetailsMismatchHandler = (expected: CustomerDetails, actual: CustomerDetails) => void;

export class CheckoutInformationPage {
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly postalCodeInput: Locator;

  constructor(
    private readonly page: Page,
    private readonly onCustomerDetailsMismatch: CustomerDetailsMismatchHandler,
  ) {
    this.firstNameInput = page.getByPlaceholder('First Name', { exact: true });
    this.lastNameInput = page.getByPlaceholder('Last Name', { exact: true });
    this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code', { exact: true });
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(this.page.getByTestId('title')).toHaveText('Checkout: Your Information');
  }

  async fillFirstNameField(firstName: string) {
    await this.firstNameInput.fill(firstName);
  }

  async fillLastNameField(lastName: string) {
    await this.lastNameInput.fill(lastName);
  }

  async fillPostalCodeField(postalCode: string) {
    await this.postalCodeInput.fill(postalCode);
  }

  async assertCustomerDetails(expected: CustomerDetails) {
    try {
      await expect(this.lastNameInput, 'Last Name retains the entered surname').toHaveValue(
        expected.lastName,
      );
    } catch (error) {
      const actual = await this.readCustomerDetails().catch(() => undefined);
      if (actual) this.onCustomerDetailsMismatch(expected, actual);
      throw error;
    }

    await expect(this.firstNameInput).toHaveValue(expected.firstName);
    await expect(this.postalCodeInput).toHaveValue(expected.postalCode);
  }

  async clickOnContinue() {
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();
  }

  async assertValidationError(expectedMessage: string) {
    await expect(this.page.getByTestId('error')).toHaveText(expectedMessage);
  }

  private async readCustomerDetails(): Promise<CustomerDetails> {
    return {
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      postalCode: await this.postalCodeInput.inputValue(),
    };
  }
}
