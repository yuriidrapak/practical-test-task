import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';
import { e2eRoot, requireBaseUrl } from './config/environment';
import type { AccountOptions } from './fixtures/authentication';

const uiBaseUrl = requireBaseUrl('UI_BASE_URL');

export default defineConfig<AccountOptions>({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : '50%',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  outputDir: resolve(e2eRoot, 'test-results'),
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: resolve(e2eRoot, 'playwright-report') }],
    ['json', { outputFile: resolve(e2eRoot, 'reports/playwright.json') }],
  ],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: uiBaseUrl,
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'standard-user',
      use: { accountRole: 'standard' },
    },
    {
      name: 'problem-user',
      testMatch: '**/checkout.spec.ts',
      use: { accountRole: 'problem' },
    },
  ],
});
