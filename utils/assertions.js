import { expect } from '@playwright/test';
import { config } from '../config/config-loader.js';

export class Assertions {
  constructor(page) {
    this.page = page;
  }

  async visible(locator, options = {}) {
    await expect(locator).toBeVisible({ timeout: config.timeouts.expect, ...options });
  }

  async hidden(locator, options = {}) {
    await expect(locator).toBeHidden({ timeout: config.timeouts.expect, ...options });
  }

  async enabled(locator, options = {}) {
    await expect(locator).toBeEnabled({ timeout: config.timeouts.expect, ...options });
  }

  async hasText(locator, expected, options = {}) {
    await expect(locator).toHaveText(expected, { timeout: config.timeouts.expect, ...options });
  }

  async containsText(locator, expected, options = {}) {
    await expect(locator).toContainText(expected, {
      timeout: config.timeouts.expect,
      ...options,
    });
  }

  async hasValue(locator, expected, options = {}) {
    await expect(locator).toHaveValue(expected, { timeout: config.timeouts.expect, ...options });
  }

  async hasUrl(expected, options = {}) {
    await expect(this.page).toHaveURL(expected, { timeout: config.timeouts.expect, ...options });
  }

  async hasTitle(expected, options = {}) {
    await expect(this.page).toHaveTitle(expected, {
      timeout: config.timeouts.expect,
      ...options,
    });
  }

  equal(actual, expected, message) {
    expect(actual, message).toEqual(expected);
  }
}
