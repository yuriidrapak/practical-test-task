import { test as base } from '@playwright/test';
import { getCredentials } from '../config/authentication';
import type { AccountRole } from '../config/authentication';
import { LoginPage } from '../pages/login-page';

export interface AccountOptions {
  accountRole: AccountRole;
}

interface AuthenticationFixtures {
  loginPage: LoginPage;
  loginUI: (accountRole: AccountRole) => Promise<void>;
}

export const test = base.extend<AccountOptions & AuthenticationFixtures>({
  accountRole: ['standard', { option: true }],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  loginUI: async ({ loginPage }, use) => {
    await use(async (accountRole) => {
      const { username, password } = getCredentials(accountRole);

      await loginPage.open();
      await loginPage.assertLoaded();
      await loginPage.signIn(username, password);
    });
  },
});
