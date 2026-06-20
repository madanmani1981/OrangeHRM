import { config } from '../config/config-loader.js';
import { expect } from '@playwright/test';

export class Waits {
  constructor(page) {
    this.page = page;
  }

  async forVisible(locator, options = {}) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.default, ...options });
    return locator;
  }

  async forHidden(locator, options = {}) {
    await locator.waitFor({ state: 'hidden', timeout: config.timeouts.default, ...options });
  }

  async forEnabled(locator, options = {}) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.default, ...options });
    await expect(locator).toBeEnabled({ timeout: options.timeout ?? config.timeouts.default });
    return locator;
  }

  async forUrl(url, options = {}) {
    await this.page.waitForURL(url, { timeout: config.timeouts.navigation, ...options });
  }

  async forLoadState(state = 'domcontentloaded', options = {}) {
    await this.page.waitForLoadState(state, {
      timeout: config.timeouts.navigation,
      ...options,
    });
  }

  async forResponse(predicate, action, options = {}) {
    const responsePromise = this.page.waitForResponse(predicate, {
      timeout: config.timeouts.default,
      ...options,
    });
    await action();
    return responsePromise;
  }

  async forRequest(predicate, action, options = {}) {
    const requestPromise = this.page.waitForRequest(predicate, {
      timeout: config.timeouts.default,
      ...options,
    });
    await action();
    return requestPromise;
  }
}
