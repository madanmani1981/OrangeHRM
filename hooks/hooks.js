import { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { config } from '../config/config-loader.js';
import { BrowserManager } from '../core/browser/browser-manager.js';
import { logger } from '../utils/logger.js';
import { writeAllureEnvironment } from '../reporting/allure-environment.js';

setDefaultTimeout(config.timeouts.scenario);

BeforeAll(async function () {
  await writeAllureEnvironment();
});

Before(async function ({ pickle }) {
  if (pickle.tags.some(({ name }) => name === '@wip')) return 'skipped';
  await this.startScenario(pickle);
});

After(async function ({ result }) {
  const failed = result?.status !== Status.PASSED;
  try {
    await this.stopScenario(failed);
  } catch (error) {
    logger.error('Failed to finalize scenario artifacts', { error });
    await this.attach(`Scenario cleanup failed:\n${error.stack ?? error.message}`, 'text/plain');
    if (!failed) throw error;
  }
});

AfterAll(async function () {
  await BrowserManager.closeAll();
});
