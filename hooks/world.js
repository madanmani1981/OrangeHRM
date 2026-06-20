import { setWorldConstructor, World } from '@cucumber/cucumber';
import { BrowserManager } from '../core/browser/browser-manager.js';
import { createScenarioLogger } from '../utils/logger.js';
import { Application } from '../application/application.js';
import { ScenarioContext } from '../core/context/scenario-context.js';

export class AutomationWorld extends World {
  async startScenario(pickle) {
    this.logger = createScenarioLogger(pickle.name);
    const tags = new Set(pickle.tags.map(({ name }) => name));
    const authenticated =
      !tags.has('@authentication') && !tags.has('@role-ess') && !tags.has('@session');
    this.browserManager = new BrowserManager({
      scenarioName: pickle.name,
      scenarioId: pickle.id,
      attach: this.attach.bind(this),
      logger: this.logger,
      authenticated,
    });
    this.page = await this.browserManager.start();
    this.context = new ScenarioContext();
    this.context.artifactsDirectory = this.browserManager.artifacts.directory;
    this.context.set('preauthenticated', authenticated);
    this.app = new Application(this.page, this.context);
  }

  async stopScenario(failed) {
    await this.browserManager?.stop({ failed });
  }
}

setWorldConstructor(AutomationWorld);
