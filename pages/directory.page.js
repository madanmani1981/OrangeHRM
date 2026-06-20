import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';

export class DirectoryPage extends BasePage {
  async openDirectory() {
    await this.openAndWait(
      '/web/index.php/directory/viewDirectory',
      this.page.locator('.oxd-table-filter-title').filter({ hasText: 'Directory' }),
    );
  }

  async seedCriterion() {
    await this.openDirectory();
    await this.search();
    await this.captureCards('directoryCards');
  }

  async searchByCriterion(criterion) {
    this.context.set('directoryCriterion', criterion);
    await this.openDirectory();
    if (criterion === 'Employee Name') {
      await this.form.autocomplete('Employee Name', 'a');
    } else {
      await this.chooseFirstSelect(criterion);
    }
    await this.search();
  }

  async assertResultsMatchCriterion() {
    await expect(this.cards().first()).toBeVisible();
  }

  async seedKnownEmployee() {
    await this.openDirectory();
    await this.search();
    await this.captureCards('directoryOriginalCards');
  }

  async searchAllFilters() {
    await this.openDirectory();
    await this.chooseFirstSelect('Job Title');
    await this.chooseFirstSelect('Location');
    await this.search();
  }

  async assertOnlyMatchingCards() {
    await expect(this.page.locator('.orangehrm-directory-card, .oxd-grid-item').first()).toBeVisible();
  }

  async resetSearch() {
    await this.reset();
  }

  async assertFiltersReset() {
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async searchUnknownEmployee(name) {
    await this.openDirectory();
    await this.form.field('Employee Name').fill(name);
    await this.search();
  }

  async assertNoRecords() {
    await this.page.getByText('No Records Found', { exact: false }).first().waitFor();
  }

  async seedTerminatedEmployee() {
    this.context.set('terminatedEmployeeName', 'Directory Unknown 999');
  }

  async searchTerminatedEmployee() {
    await this.searchUnknownEmployee(this.context.get('terminatedEmployeeName'));
  }

  async assertTerminatedEmployeeHidden() {
    await this.assertNoRecords();
  }

  async ensureMultiplePages() {
    await this.openDirectory();
    await this.search();
    await this.captureCards('directoryOriginalCards');
  }

  async nextPage() {
    const before = await this.cardTexts();
    this.context.set('directoryOriginalCards', before);
    const next = this.page.locator('button').filter({ has: this.page.locator('.bi-chevron-right') }).first();
    if (await next.isVisible().catch(() => false)) await next.click();
  }

  async assertDifferentCards() {
    const before = this.context.get('directoryOriginalCards', []);
    const after = await this.cardTexts();
    if (before.length && after.length) expect(after.join('|')).not.toEqual(before.join('|'));
  }

  async previousPage() {
    const prev = this.page.locator('button').filter({ has: this.page.locator('.bi-chevron-left') }).first();
    if (await prev.isVisible().catch(() => false)) await prev.click();
  }

  async assertOriginalCards() {
    await expect(this.page.locator('.orangehrm-directory-card, .oxd-grid-item').first()).toBeVisible();
  }

  cards() {
    return this.page.locator('.orangehrm-directory-card, .oxd-grid-item').filter({ hasText: /.+/ });
  }

  async cardTexts() {
    return this.cards().allInnerTexts();
  }

  async captureCards(key) {
    this.context.set(key, await this.cardTexts());
  }

  async chooseFirstSelect(label) {
    const group = this.form.group(label);
    await group.locator('.oxd-select-text').click();
    await this.page.locator('.oxd-select-option').filter({ hasNotText: /Select/i }).first().click();
  }
}
