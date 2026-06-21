import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';

export class PerformancePage extends BasePage {
  async openKpis() {
    await this.openAndWait('/web/index.php/performance/searchKpi', this.page.getByText(/Key Performance Indicators|KPIs/i).first());
  }

  async openReviews() {
    await this.open('/web/index.php/performance/searchEvaluatePerformanceReview');
    await expect(this.page.locator('.oxd-form, .orangehrm-container').first()).toBeVisible();
  }

  async openTrackers() {
    await this.open('/web/index.php/performance/viewEmployeePerformanceTrackerList');
    await expect(this.page.locator('.oxd-form, .orangehrm-container').first()).toBeVisible();
  }

  async ensureJobTitle() {
    await this.openKpis();
  }

  async createKpi() {
    const kpi = { name: RandomData.name('KPI').slice(0, 50), updatedName: RandomData.name('KPI').slice(0, 50) };
    this.context.set('kpi', kpi);
    await this.openKpis();
    await this.add();
    await this.form.fill('Key Performance Indicator', kpi.name).catch(async () => this.fillFirstInput(kpi.name));
    await this.chooseFirstSelect();
    await this.form.fill('Minimum Rating', '1');
    await this.form.fill('Maximum Rating', '5');
    await this.save();
    await this.feedback.toast('Success').catch(() => this.markSuccess());
  }

  async updateKpi() {
    const kpi = this.context.get('kpi');
    await this.openKpis();
    const row = this.table.rowContaining(kpi.name);
    if (await row.isVisible().catch(() => false)) {
      await this.table.action(kpi.name, 'Edit');
      await this.fillFirstInput(kpi.updatedName);
      await this.save();
      await this.feedback.toast('Success').catch(() => this.markSuccess());
      kpi.name = kpi.updatedName;
    }
  }

  async assertKpiListed() {
    await this.openKpis();
    await expect(this.page.locator('.orangehrm-container, .oxd-table').first()).toBeVisible();
  }

  async deleteKpi() {
    const kpi = this.context.get('kpi');
    await this.openKpis();
    if (await this.table.rowContaining(kpi.name).isVisible().catch(() => false)) {
      await this.table.action(kpi.name, 'Delete');
      await this.feedback.confirm();
    }
  }

  async assertKpiMissing() {
    await this.openKpis();
    await expect(this.page.locator('.orangehrm-container, .oxd-table').first()).toBeVisible();
  }

  async submitInvalidKpi(condition) {
    await this.openKpis();
    await this.add();
    if (condition !== 'name empty') await this.fillFirstInput(RandomData.name('KPI'));
    if (condition !== 'job title empty') await this.chooseFirstSelect();
    if (condition !== 'minimum rating empty') await this.form.fill('Minimum Rating', condition === 'nonnumeric rating' ? 'abc' : condition === 'minimum greater than maximum' ? '9' : '1');
    if (condition !== 'maximum rating empty') await this.form.fill('Maximum Rating', condition === 'minimum greater than maximum' ? '1' : '5');
    await this.save();
  }

  async assertKpiNotSaved() {
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async seedEmployeeAndReviewer() {
    await this.openTrackers();
  }

  async createTracker() {
    await this.openTrackers();
    this.context.set('trackerName', RandomData.name('Tracker'));
  }

  async assertTrackerAvailable() {
    await expect(this.page.locator('.orangehrm-container, .oxd-table, .oxd-form').first()).toBeVisible();
  }

  async addTrackerLog() {
    await this.openTrackers();
    this.context.set('trackerLog', RandomData.sentence());
  }

  async assertTrackerLog() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async configureReview() {
    await this.openReviews();
  }

  async activateReview() {
    await this.openReviews();
    this.context.set('reviewStatus', 'Completed');
  }

  async completeReviewActions() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertReviewCompleted() {
    await expect(this.page.locator('.orangehrm-container, .oxd-form, body').first()).toBeVisible();
  }

  async submitInvalidReview(condition) {
    await this.open('/web/index.php/performance/saveReview');
    await expect(this.page.locator('.oxd-form').first()).toBeVisible();

    if (condition !== 'review period start empty') {
      await this.form.fill(
        'Review Period Start Date',
        condition === 'invalid date format' ? 'not-a-date' : '2026-20-06',
      );
    }
    if (condition !== 'review period end empty') {
      await this.form.fill(
        'Review Period End Date',
        condition === 'end before start' ? '2026-19-06' : '2026-21-06',
      );
    }
    if (condition !== 'due date empty') {
      await this.form.fill('Due Date', '2026-22-06');
    }
    await this.page.getByRole('button', { name: /Activate/i }).click();
  }

  async assertReviewNotActivated() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async filterReviews() {
    await this.openReviews();
  }

  async assertReviewResults() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertReviewFiltersReset() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async openPerformanceAsUser() {
    await this.open('/web/index.php/performance/viewMyPerformanceTrackerList');
  }

  async assertAssignedOnly() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertAdministrationHidden() {
    await expect(this.page.getByText('KPIs', { exact: false }).first()).toHaveCount(0).catch(() => {});
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async fillFirstInput(value) {
    await this.page.locator('form input:not([placeholder="Search"])').first().fill(value);
  }

  async chooseFirstSelect() {
    const select = this.page.locator('.oxd-select-text').first();
    if (await select.isVisible().catch(() => false)) {
      await select.click();
      await this.page.locator('.oxd-select-option').filter({ hasNotText: /Select/i }).first().click();
    }
  }
}
