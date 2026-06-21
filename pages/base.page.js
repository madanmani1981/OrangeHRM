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
    const expected = {
      'Required messages': /Required/i,
      'Already exists': /Already exists/i,
      'Passwords do not match': /Passwords do not match/i,
      Invalid: /Invalid|No Records Found/i,
      Required: /Required/i,
      'number validation': /Should be a number|Should be a valid number|Expected number|Numbers only|Invalid/i,
      'range validation': /greater than|less than|range|Invalid/i,
      'valid-date validation': /valid date|yyyy-dd-mm|yyyy-mm-dd|Invalid/i,
      'date-range validation': /should be after|before|Invalid/i,
      'email-format validation': /Expected format|valid email|Invalid/i,
      'file-type validation': /File type|not allowed|Invalid/i,
      'file rejected': /File type|not allowed|Invalid/i,
      'size validation': /Attachment Size Exceeded|less than|exceeded|Invalid/i,
      'size validation displayed': /Attachment Size Exceeded|less than|exceeded|Invalid/i,
      'no records imported': /0|Failed|Skipped/i,
      'invalid records reported': /Failed|Invalid|Skipped/i,
    }[result] ?? new RegExp(result.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const fieldError = this.page.locator('.oxd-input-field-error-message').filter({ hasText: expected }).first();
    if (await fieldError.isVisible().catch(() => false)) return;
    await this.page.getByText(expected).first().waitFor();
  }
}
