import { config } from '../../config/config-loader.js';
import { retry } from '../../utils/retry.js';
import { LoginFormComponent } from '../../pages/components/login-form.component.js';

export class AuthStateManager {
  static statePromises = new WeakMap();

  static async admin(browser) {
    if (!this.statePromises.has(browser)) {
      const statePromise = this.#createAdminState(browser).catch((error) => {
        this.statePromises.delete(browser);
        throw error;
      });
      this.statePromises.set(browser, statePromise);
    }
    return this.statePromises.get(browser);
  }

  static async #createAdminState(browser) {
    const context = await browser.newContext({ baseURL: config.baseUrl });
    try {
      const page = await context.newPage();
      const loginForm = new LoginFormComponent(page);
      await retry(
        async () => {
          await page.goto('/web/index.php/auth/login', { waitUntil: 'commit' });
          await loginForm.waitUntilReady({ timeout: config.timeouts.navigation });
        },
        {
          attempts: 2,
          shouldRetry: (error) => /Timeout|ERR_NETWORK|Navigation/i.test(error.message),
        },
      );
      await loginForm.signIn(config.users.admin.username, config.users.admin.password);
      await page.waitForURL(/\/dashboard\/index/);
      return await context.storageState();
    } finally {
      await context.close();
    }
  }
}
