import { chromium, firefox, webkit } from '@playwright/test';
import { config } from '../../config/config-loader.js';
import { ensureDirectory } from '../../utils/file-utils.js';
import { ArtifactManager } from '../artifacts/artifact-manager.js';
import { AuthStateManager } from './auth-state-manager.js';

const browserTypes = { chromium, firefox, webkit };
const browserCloseTimeout = 10_000;

async function closeBrowser(browser) {
  let timeoutId;
  try {
    await Promise.race([
      browser.close(),
      new Promise((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error(`Browser close exceeded ${browserCloseTimeout}ms`)),
          browserCloseTimeout,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeoutId);
  }
}

export class BrowserManager {
  static browserPromises = new Map();

  static async getBrowser(browserName = config.browser.name) {
    if (!browserTypes[browserName]) throw new Error(`Unsupported browser: ${browserName}`);

    if (!this.browserPromises.has(browserName)) {
      const browserPromise = browserTypes[browserName].launch({
        headless: config.browser.headless,
        slowMo: config.browser.slowMo,
      });
      this.browserPromises.set(browserName, browserPromise);
    }

    return this.browserPromises.get(browserName);
  }

  static async closeAll() {
    const browsers = await Promise.all(this.browserPromises.values());
    const results = await Promise.allSettled(browsers.map((browser) => closeBrowser(browser)));
    this.browserPromises.clear();
    const errors = results
      .filter(({ status }) => status === 'rejected')
      .map(({ reason }) => reason);
    if (errors.length) throw new AggregateError(errors, 'Failed to close all browsers');
  }

  constructor({ scenarioName, scenarioId, attach, logger, authenticated }) {
    this.logger = logger;
    this.authenticated = authenticated;
    this.artifacts = new ArtifactManager({ scenarioName, scenarioId, attach, logger });
  }

  async start() {
    this.browser = await BrowserManager.getBrowser();
    const storageState = this.authenticated
      ? await AuthStateManager.admin(this.browser)
      : undefined;
    const recordVideo = config.artifacts.videoOnFailure
      ? { dir: ensureDirectory(this.artifacts.pathFor('video')) }
      : undefined;

    this.context = await this.browser.newContext({
      baseURL: config.baseUrl,
      ignoreHTTPSErrors: config.browser.ignoreHTTPSErrors,
      recordVideo,
      storageState,
      viewport: { width: 1440, height: 900 },
      locale: 'en-US',
      timezoneId: 'Asia/Kolkata',
    });
    this.context.setDefaultTimeout(config.timeouts.action);
    this.context.setDefaultNavigationTimeout(config.timeouts.navigation);

    if (config.artifacts.traceOnFailure) {
      await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
    }

    this.page = await this.context.newPage();
    this.page.on('console', (message) => {
      if (message.type() === 'error') {
        this.logger.error(`Browser console: ${message.text()}`);
      }
    });
    this.page.on('pageerror', (error) => this.logger.error('Unhandled page error', { error }));
    this.page.on('requestfailed', (request) => {
      if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
      this.logger.warn(`Request failed: ${request.method()} ${request.url()}`, {
        failure: request.failure()?.errorText,
      });
    });
    this.logger.info(`Started ${config.browser.name} browser context`);
    return this.page;
  }

  async stop({ failed }) {
    if (!this.context) return;

    const video = this.page?.video();
    const errors = [];
    const finalize = async (operation, description) => {
      try {
        await operation();
      } catch (error) {
        errors.push(error);
        this.logger.error(`Failed to ${description}`, { error });
      }
    };

    if (failed && this.page) {
      await finalize(() => this.artifacts.captureScreenshot(this.page), 'capture screenshot');
    }
    await finalize(() => this.artifacts.stopTrace(this.context, failed), 'save trace');
    await finalize(() => this.context.close(), 'close browser context');
    await finalize(() => this.artifacts.saveVideo(video, failed), 'save video');
    this.logger.info('Closed browser context');

    if (!failed && errors.length) {
      throw new AggregateError(errors, 'Scenario cleanup failed');
    }
  }
}
