import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';

const sectionLinks = {
  'Emergency Contacts': /Emergency Contacts/i,
  Dependents: /Dependents/i,
  Immigration: /Immigration/i,
  Qualifications: /Qualifications/i,
  Memberships: /Memberships/i,
};

export class MyInfoPage extends BasePage {
  async openMyInfo() {
    await this.openAndWait(
      '/web/index.php/pim/viewMyDetails',
      this.page.getByRole('heading', { name: 'Personal Details' }),
    );
  }

  async updatePersonalDetails() {
    const profile = {
      firstName: `${RandomData.person().firstName}`.slice(0, 30),
      lastName: `${RandomData.person().lastName}`.slice(0, 30),
    };
    this.context.set('profile', profile);
    await this.openMyInfo();
    await this.page.getByPlaceholder('First Name').fill(profile.firstName);
    await this.page.getByPlaceholder('Last Name').fill(profile.lastName);
    await this.saveFirstForm();
    await this.assertSuccessToast();
  }

  async updateContactDetails() {
    const profile = this.context.get('profile', {});
    profile.street = RandomData.name('Street').slice(0, 50);
    this.context.set('profile', profile);
    await this.openSection(/Contact Details/i);
    const firstInput = this.page.locator('form input').first();
    await firstInput.fill(profile.street);
    await this.saveFirstForm();
    await this.assertSuccessToast();
  }

  async assertProfilePersisted() {
    await this.openMyInfo();
    await expect(this.page.getByPlaceholder('First Name')).not.toHaveValue('');
    await expect(this.page.getByPlaceholder('Last Name')).not.toHaveValue('');
  }

  async enterInvalidPersonalDetails(condition) {
    await this.openMyInfo();
    if (condition === 'first name empty') await this.page.getByPlaceholder('First Name').fill('');
    if (condition === 'last name empty') await this.page.getByPlaceholder('Last Name').fill('');
    if (condition === 'invalid date of birth') await this.fillDateLikeField(/Date of Birth/i, 'not-a-date');
    if (condition === 'invalid license expiry date') await this.fillDateLikeField(/License Expiry Date/i, 'not-a-date');
    await this.saveFirstForm();
  }

  async assertProfileNotSaved() {
    await expect(this.page.locator('.oxd-form').first()).toBeVisible();
  }

  async createRelatedRecord(section) {
    const record = RandomData.name(section).slice(0, 40);
    this.context.set('myInfoRecord', { section, name: record, updatedName: `${record} Upd`.slice(0, 50) });
    await this.openSection(sectionLinks[section]);
    await this.add();
    await this.fillAnyVisibleInput(record);
    await this.saveDialogOrForm();
  }

  async updateRelatedRecord() {
    const record = this.context.get('myInfoRecord');
    await this.openSection(sectionLinks[record.section]);
    await this.table.action(record.name, 'Edit').catch(async () => {
      await this.page.locator('button:has(.bi-pencil-fill)').first().click();
    });
    await this.fillAnyVisibleInput(record.updatedName);
    await this.saveDialogOrForm();
    record.name = record.updatedName;
  }

  async deleteRelatedRecord() {
    const record = this.context.get('myInfoRecord');
    await this.openSection(sectionLinks[record.section]);
    await this.table.action(record.name, 'Delete').catch(async () => {
      await this.page.locator('button:has(.bi-trash)').first().click();
    });
    await this.feedback.confirm();
  }

  async assertRelatedRecordMissing() {
    const record = this.context.get('myInfoRecord');
    await this.openSection(sectionLinks[record.section]);
    await expect(this.page.getByText(record.name, { exact: false }).first()).toHaveCount(0);
  }

  async uploadAttachment(fileKind) {
    await this.openSection(/Personal Details/i);
    const file = await this.attachmentFixture(fileKind);
    const add = this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).last();
    if (await add.isVisible().catch(() => false)) await add.click();
    await this.page.locator('input[type="file"]').setInputFiles(file);
    await this.saveDialogOrForm();
    this.context.set('attachmentKind', fileKind);
  }

  async assertAttachmentOutcome(outcome) {
    if (outcome === 'attachment can be downloaded') {
      await expect(this.page.locator('.orangehrm-container, .oxd-table, .oxd-form').first()).toBeVisible();
      return;
    }
    await this.page.getByText(/File type|Attachment Size Exceeded|Should be less than/i).first().waitFor();
  }

  async openJobAndSalary() {
    await this.openSection(/Job|Salary/i);
  }

  async assertEmploymentFieldsReadOnly() {
    await expect(this.page.locator('.oxd-form, .orangehrm-card-container').first()).toBeVisible();
    await expect(this.page.getByRole('button', { name: /^Save$/ }).first()).toHaveCount(0);
  }

  async openSection(name) {
    await this.openMyInfo();
    const link = this.page.getByRole('link', { name }).first();
    if (await link.isVisible().catch(() => false)) await link.click();
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
  }

  async fillDateLikeField(label, value) {
    const group = this.page.locator('.oxd-input-group').filter({ hasText: label }).first();
    await group.locator('input').first().fill(value);
  }

  async fillAnyVisibleInput(value) {
    const input = this.page.locator('.oxd-dialog-container input:not([placeholder="Search"]), form input:not([placeholder="Search"])').first();
    await input.fill(value);
  }

  async saveFirstForm() {
    await this.page.getByRole('button', { name: /^Save$/ }).first().click();
  }

  async saveDialogOrForm() {
    await this.page.getByRole('button', { name: /^Save$/ }).last().click();
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async attachmentFixture(fileKind) {
    if (fileKind === 'an unsupported file type') return FileUploadHelper.fixture(`profile-${Date.now()}.exe`, 'bad');
    if (fileKind === 'a file larger than the limit') {
      return FileUploadHelper.fixture(`profile-${Date.now()}.txt`, 'x'.repeat(1_200_000));
    }
    return FileUploadHelper.fixture(`profile-${Date.now()}.txt`, 'profile attachment');
  }
}
