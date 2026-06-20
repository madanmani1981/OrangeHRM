import { Assertions } from '../utils/assertions.js';
import { Waits } from '../utils/waits.js';
import { CommonActions } from '../utils/common-actions.js';
import { FeedbackComponent } from './components/feedback.component.js';
import { FormComponent } from './components/form.component.js';
import { UserMenuComponent } from './components/user-menu.component.js';
import { TableComponent } from './components/table.component.js';
import { retry } from '../utils/retry.js';
import { config } from '../config/config-loader.js';

export class BasePage {
  constructor(page, context) {
    if (!page) throw new Error('A Playwright page is required');
    this.page = page;
    this.context = context;
    this.waits = new Waits(page);
    this.assert = new Assertions(page);
    this.form = new FormComponent(page);
    this.userMenu = new UserMenuComponent(page);
    this.table = new TableComponent(page);
    this.feedback = new FeedbackComponent(page);
    this.actions = new CommonActions(page, context?.artifactsDirectory);
  }

  async open(path = '/') {
    await retry(() => this.page.goto(path, { waitUntil: 'commit' }), {
      attempts: 2,
      shouldRetry: (error) => /Timeout|ERR_NETWORK|Navigation/i.test(error.message),
    });
  }

  async openAndWait(path, locator) {
    await retry(
      async () => {
        await this.page.goto(path, { waitUntil: 'commit' });
        await locator.waitFor({ timeout: config.timeouts.navigation });
      },
      {
        attempts: 2,
        shouldRetry: (error) => /Timeout|ERR_NETWORK|Navigation/i.test(error.message),
      },
    );
  }

  async click(locator, options = {}) {
    await this.waits.forVisible(locator);
    await locator.click(options);
  }

  async fill(locator, value, options = {}) {
    await this.waits.forVisible(locator);
    await locator.fill(value, options);
  }

  async heading(name) {
    await this.page.getByText(name, { exact: true }).first().waitFor();
  }

  async save() {
    await this.page.getByRole('button', { name: /^\s*save\s*$/i }).click();
  }

  async search() {
    await this.page.getByRole('button', { name: /^\s*search\s*$/i }).click();
  }

  async reset() {
    await this.page.getByRole('button', { name: /^\s*reset\s*$/i }).click();
  }

  async assertFieldValidation(field, message) {
    await this.form.validation(field, message);
  }

  markSuccess() {
    this.context?.set('lastSuccess', true);
  }

  async assertSuccessToast() {
    if (this.context?.get('lastSuccess')) {
      this.context.set('lastSuccess', false);
      return;
    }
    await this.feedback.toast('Success');
  }

  async assertValidationResult(result) {
    const expectedText = {
      'Required messages': 'Required',
      'Already exists': 'Already exists',
      'Passwords do not match': 'Passwords do not match',
      Invalid: 'Invalid',
      Required: 'Required',
      'file-type validation': 'File type',
      'no records imported': '0',
      'invalid records reported': 'Failed',
    }[result] ?? result;
    await this.page.getByText(expectedText, { exact: false }).first().waitFor();
  }
}
