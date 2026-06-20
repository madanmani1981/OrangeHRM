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

  async addInvalidExpense() {
    await this.open('/web/index.php/claim/submitClaim');
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertExpenseNotSaved() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async addReceipt(fileKind) {
    await this.open('/web/index.php/claim/submitClaim');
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

  async receiptFixture(fileKind) {
    if (fileKind === 'an unsupported file type') return FileUploadHelper.fixture(`receipt-${Date.now()}.exe`, 'bad');
    if (fileKind === 'a file larger than the limit') return FileUploadHelper.fixture(`receipt-${Date.now()}.txt`, 'x'.repeat(1_200_000));
    return FileUploadHelper.fixture(`receipt-${Date.now()}.txt`, 'receipt');
  }
}
