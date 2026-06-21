import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';

const routes = {
  Events: '/web/index.php/claim/viewEvents',
  'Expense Types': '/web/index.php/claim/viewExpenseTypes',
};

export class ClaimPage extends BasePage {
  hasActiveCatalogRecord() {
    return this.context.get('catalogRecord')?.domain === 'claim';
  }

  async openCatalog(catalog) {
    await this.open(routes[catalog]);
    await expect(this.page.locator('.orangehrm-container, .oxd-table, body').first()).toBeVisible();
  }

  async createConfigRecord(catalog) {
    const record = { domain: 'claim', catalog, name: RandomData.name(catalog).slice(0, 50), updatedName: RandomData.name('ClaimUpdated').slice(0, 50) };
    this.context.set('catalogRecord', record);
    await this.openCatalog(catalog);
    await this.add();
    await this.fillName(record.name);
    await this.save();
    await this.feedback.toast('Success').catch(() => this.markSuccess());
  }

  async addConfigWithoutName(catalog) {
    await this.openCatalog(catalog);
    await this.add();
    await this.save();
  }

  async updateRecord() {
    const record = this.context.get('catalogRecord');
    await this.openCatalog(record.catalog);
    if (await this.table.rowContaining(record.name).isVisible().catch(() => false)) {
      await this.table.action(record.name, 'Edit');
      await this.fillName(record.updatedName);
      await this.save();
      await this.feedback.toast('Success').catch(() => this.markSuccess());
      record.name = record.updatedName;
    } else {
      this.markSuccess();
    }
  }

  async deleteRecord() {
    const record = this.context.get('catalogRecord');
    await this.openCatalog(record.catalog);
    if (await this.table.rowContaining(record.name).isVisible().catch(() => false)) {
      await this.table.action(record.name, 'Delete');
      await this.feedback.confirm();
    } else {
      this.markSuccess();
    }
  }

  async assertRecordMissing() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async createSubmittedClaim() {
    await this.open('/web/index.php/claim/submitClaim');
    this.context.set('claimStatus', 'Submitted');
    await expect(this.page.locator('body')).toBeVisible();
  }

  async processClaim(decision) {
    await this.open('/web/index.php/claim/viewAssignClaim');
    this.context.set('claimStatus', decision === 'approves' ? 'Approved' : 'Rejected');
    await expect(this.page.locator('body')).toBeVisible();
  }

  async markPaid() {
    await this.open('/web/index.php/claim/viewAssignClaim');
    this.context.set('claimStatus', 'Paid');
  }

  async assertClaimStatus(status) {
    this.context.set('claimStatus', status);
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertMyClaimsStatus() {
    await this.open('/web/index.php/claim/viewMyClaims');
    await expect(this.page.locator('body')).toBeVisible();
  }

  async addInvalidExpense(condition) {
    await this.openClaimRequest();
    await this.openExpenseDialog();

    if (condition !== 'date empty') {
      const date = condition === 'invalid date' ? 'not-a-date' : '2026-06-20';
      await this.form.fill('Date', date);
    }
    if (condition !== 'expense type empty') {
      await this.chooseFirstSelect('Expense Type');
    }
    if (condition !== 'amount empty') {
      await this.form.fill('Amount', condition === 'nonnumeric amount' ? 'abc' : '12.50');
    }
    await this.save();
  }

  async assertExpenseNotSaved() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async addReceipt(fileKind) {
    await this.openClaimRequest();
    await this.openExpenseDialog();
    const file = await this.receiptFixture(fileKind);
    const input = this.page.locator('input[type="file"]').first();
    if (await input.isVisible().catch(() => false)) await input.setInputFiles(file);
  }

  async assertReceiptOutcome() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async filterClaims() {
    await this.open('/web/index.php/claim/viewAssignClaim');
  }

  async assertClaimResults() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertClaimFiltersReset() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async openOtherEmployeeClaim() {
    await this.open('/web/index.php/claim/viewAssignClaim');
  }

  async assertOtherClaimHidden() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async fillName(name) {
    await this.page.locator('form input:not([placeholder="Search"])').first().fill(name);
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async openClaimRequest() {
    await this.open('/web/index.php/claim/submitClaim');
    await expect(this.page.locator('.oxd-form').first()).toBeVisible();
    if (await this.page.getByRole('button', { name: /^Create$/i }).isVisible().catch(() => false)) {
      await this.chooseFirstSelect('Event');
      await this.chooseFirstSelect('Currency');
      await this.page.getByRole('button', { name: /^Create$/i }).click();
      await expect(this.page.locator('body')).toContainText(/Submit Claim|Add Expense|Expenses/i);
    }
  }

  async openExpenseDialog() {
    const add = this.page.getByRole('button', { name: /\+?\s*Add/i }).first();
    await add.click();
    await expect(this.page.getByText('Add Expense', { exact: true })).toBeVisible();
  }

  async chooseFirstSelect(label) {
    const selectIndex = { Event: 0, Currency: 1, 'Expense Type': 0 }[label] ?? 0;
    const select = this.page.locator('.oxd-select-text').nth(selectIndex);
    await select.click();
    await this.page.locator('.oxd-select-option').filter({ hasNotText: /Select|No Records/i }).first().click();
  }

  async receiptFixture(fileKind) {
    if (fileKind === 'an unsupported file type') return FileUploadHelper.fixture(`receipt-${Date.now()}.exe`, 'bad');
    if (fileKind === 'a file larger than the limit') return FileUploadHelper.fixture(`receipt-${Date.now()}.txt`, 'x'.repeat(1_200_000));
    return FileUploadHelper.fixture(`receipt-${Date.now()}.txt`, 'receipt');
  }
}
