import { defineConfig, devices } from '@playwright/test';
import { config } from './config/config-loader.js';

export default defineConfig({
  testDir: './unit',
  fullyParallel: true,
  workers: config.execution.workers,
  retries: config.execution.retries,
  timeout: config.timeouts.scenario,
  expect: { timeout: config.timeouts.expect },
  outputDir: config.paths.testResults,
  reporter: [['list'], ['allure-playwright', { outputFolder: config.paths.allureResults }]],
  use: {
    baseURL: config.baseUrl,
    headless: config.browser.headless,
    actionTimeout: config.timeouts.action,
    navigationTimeout: config.timeouts.navigation,
    ignoreHTTPSErrors: config.browser.ignoreHTTPSErrors,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
