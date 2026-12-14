import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/');
  }

  async assertLoaded() {
    await expect(this.page.getByPlaceholder('Username', { exact: true })).toBeVisible();
    await expect(this.page.getByPlaceholder('Password', { exact: true })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Login', exact: true })).toBeEnabled();
  }

  async signIn(username: string, password: string) {
    await this.page.getByPlaceholder('Username', { exact: true }).fill(username);
    await this.page.getByPlaceholder('Password', { exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.page.getByTestId('inventory-list')).toBeVisible();
  }
}
