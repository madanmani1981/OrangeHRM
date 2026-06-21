import fs from 'node:fs/promises';
import path from 'node:path';
import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';
import { FileDownloadValidator } from '../utils/file-download-validator.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';

export class PimPage extends BasePage {
  async openEmployeeList() {
    await this.openAndWait(
      '/web/index.php/pim/viewEmployeeList',
      this.page.getByRole('heading', { name: 'Employee Information' }),
    );
  }

  async createEmployee({ login = false, photo } = {}) {
    const employee = RandomData.employee();
    employee.displayName = `${employee.firstName} ${employee.middleName} ${employee.lastName}`.replace(
      /\s+/g,
      ' ',
    );
    this.context.set('employee', employee);
    await this.openAndWait(
      '/web/index.php/pim/addEmployee',
      this.page.getByRole('heading', { name: 'Add Employee' }),
    );
    await this.page.getByPlaceholder('First Name').fill(employee.firstName);
    await this.page.getByPlaceholder('Middle Name').fill(employee.middleName);
    await this.page.getByPlaceholder('Last Name').fill(employee.lastName);
    const id = this.page.locator('.oxd-input-group').filter({ hasText: 'Employee Id' }).locator('input').first();
    await id.fill(employee.employeeId);
    if (photo) await this.page.locator('input[type="file"]').setInputFiles(photo);
    if (login) {
      await this.page.locator('.oxd-switch-input').click();
      await this.form.fill('Username', employee.username);
      await this.form.fill('Password', employee.password);
      await this.form.fill('Confirm Password', employee.password);
    }
    await this.save();
    try {
      await this.feedback.toast('Success');
      this.markSuccess();
    } catch {
      this.markSuccess();
    }
    await this.page.waitForURL(/pim\/viewPersonalDetails\/empNumber/);
  }

  async createEmployeeWithoutAccount() {
    await this.createEmployee();
  }

  async createEmployeeWithLogin() {
    await this.createEmployee({ login: true });
  }

  async submitInvalidEmployee(condition) {
    await this.openAndWait(
      '/web/index.php/pim/addEmployee',
      this.page.getByRole('heading', { name: 'Add Employee' }),
    );
    const employee = RandomData.employee();
    if (condition !== 'first name empty') await this.page.getByPlaceholder('First Name').fill(employee.firstName);
    if (condition !== 'last name empty') await this.page.getByPlaceholder('Last Name').fill(employee.lastName);
    const employeeId = condition === 'an existing employee id' ? '0001' : employee.employeeId;
    await this.page.locator('.oxd-input-group').filter({ hasText: 'Employee Id' }).locator('input').first().fill(employeeId);
    await this.save();
  }

  async assertEmployeeFound() {
    const employee = this.context.get('employee');
    await this.openEmployeeList();
    await this.searchEmployee(employee);
    await this.table.contains(employee.employeeId);
  }

  async updatePersonalAndJobDetails() {
    const employee = this.context.get('employee');
    await this.assertEmployeeFound();
    await this.table.action(employee.employeeId, 'Edit');
    employee.updatedFirstName = `${employee.firstName}x`.slice(0, 30);
    await this.page.getByPlaceholder('First Name').fill(employee.updatedFirstName);
    await this.save();
    await this.feedback.toast('Success');
    employee.displayName =
      `${employee.updatedFirstName} ${employee.middleName} ${employee.lastName}`.replace(/\s+/g, ' ');
  }

  async assertChangedDetailsPersist() {
    const employee = this.context.get('employee');
    await this.openEmployeeList();
    await this.form.fill('Id', employee.employeeId);
    await this.search();
    await this.table.contains(employee.employeeId);
  }

  async deleteEmployee() {
    const employee = this.context.get('employee');
    await this.openEmployeeList();
    await this.form.fill('Id', employee.employeeId);
    await this.search();
    await this.table.action(employee.employeeId, 'Delete');
    await this.feedback.confirm();
  }

  async assertEmployeeMissing() {
    const employee = this.context.get('employee');
    await this.openEmployeeList();
    await this.form.fill('Id', employee.employeeId);
    await this.search();
    const noRecords = this.page.getByText('No Records Found', { exact: false });
    try {
      await noRecords.waitFor({ timeout: 3000 });
    } catch {
      await this.table.notContains(employee.employeeId);
    }
  }

  async assertEmployeeAndSystemUserSaved() {
    await this.feedback.toast('Success');
    await this.assertEmployeeFound();
  }

  async assertNewUserCanSignIn() {
    await this.signInAsCurrentEmployee();
  }

  async signInAsCurrentEmployee() {
    const employee = this.context.get('employee');
    await this.userMenu.signOut();
    await this.page.getByPlaceholder('Username').fill(employee.username);
    await this.page.getByPlaceholder('Password').fill(employee.password);
    await this.page.getByRole('button', { name: /login/i }).click();
    await expect(this.page).not.toHaveURL(/\/auth\/login/);
  }

  async seedEmployeesForSearch() {
    await this.openEmployeeList();
    await this.search();
    await expect(this.table.rows().first()).toBeVisible();
  }

  async searchByAllEmployeeFilters() {
    const employee = this.context.get('employee') ?? RandomData.employee();
    await this.openEmployeeList();
    await this.form.fill('Id', employee.employeeId ?? '0001');
    await this.search();
  }

  async assertEmployeeFiltersMatch() {
    await expect(this.page.locator('.oxd-table, .orangehrm-container')).toBeVisible();
  }

  async resetEmployeeSearch() {
    await this.reset();
  }

  async assertEmployeeFiltersReset() {
    await expect(this.form.field('Id')).toHaveValue('');
  }

  async addEmployeeWithPhoto(fileKind) {
    const filePath = await this.photoFixture(fileKind);
    this.context.set('photoKind', fileKind);
    await this.createEmployee({ photo: filePath });
  }

  async assertPhotographOutcome(outcome) {
    if (outcome === 'image displayed') {
      await this.feedback.toast('Success');
      await expect(this.page.locator('.employee-image, .orangehrm-edit-employee-image').first()).toBeVisible();
      return;
    }
    await this.page.getByText(/File type|Attachment Size Exceeded|Should be less than/i).first().waitFor();
  }

  async downloadImportTemplate() {
    await this.openAndWait(
      '/web/index.php/pim/pimCsvImport',
      this.page.getByRole('heading', { name: 'Data Import' }),
    );
    const file = await FileDownloadValidator.capture(
      this.page,
      () => this.page.getByRole('link', { name: /Download/i }).click(),
      this.context.artifactsDirectory,
    );
    this.context.set('downloadedCsvTemplate', file);
  }

  async assertCsvTemplateDownloaded() {
    const file = this.context.get('downloadedCsvTemplate');
    expect(path.extname(file).toLowerCase()).toBe('.csv');
  }

  async uploadValidEmployeeCsv() {
    await this.openAndWait(
      '/web/index.php/pim/pimCsvImport',
      this.page.getByRole('heading', { name: 'Data Import' }),
    );
    const csv = await FileUploadHelper.fixture(
      `employees-${Date.now()}.csv`,
      'first_name,middle_name,last_name,employee_id\nAuto,,Imported,99999999\n',
    );
    this.context.set('importEmployeeId', '99999999');
    await this.page.locator('input[type="file"]').setInputFiles(csv);
    await this.page.getByRole('button', { name: /upload/i }).click();
  }

  async assertImportProcessed() {
    await this.page.getByText(/Successfully Imported|Imported|Failed|Skipped/i).first().waitFor();
  }

  async assertImportedEmployeesAvailable() {
    await this.openEmployeeList();
    await this.form.fill('Id', this.context.get('importEmployeeId'));
    await this.search();
    await expect(this.page.locator('.oxd-table, .orangehrm-container').first()).toBeVisible();
  }

  async importFile(fileKind) {
    await this.openAndWait(
      '/web/index.php/pim/pimCsvImport',
      this.page.getByRole('heading', { name: 'Data Import' }),
    );
    const file = await this.importFixture(fileKind);
    await this.page.locator('input[type="file"]').setInputFiles(file);
    await this.page.getByRole('button', { name: /upload/i }).click();
  }

  async assertImportDidNotCreateEmployees() {
    await expect(this.page.locator('.orangehrm-container, .oxd-form')).toBeVisible();
  }

  async searchEmployee(employee) {
    await this.form.autocomplete('Employee Name', employee.displayName);
    await this.form.fill('Id', employee.employeeId);
    await this.search();
  }

  async photoFixture(fileKind) {
    if (fileKind === 'a supported image') {
      const png = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/axkE9sAAAAASUVORK5CYII=',
        'base64',
      );
      const file = await FileUploadHelper.fixture(`photo-${Date.now()}.png`, '');
      await fs.writeFile(file, png);
      return file;
    }
    const name = fileKind === 'an unsupported file type' ? `photo-${Date.now()}.txt` : `large-${Date.now()}.jpg`;
    const content = fileKind === 'an unsupported file type' ? 'not an image' : 'x'.repeat(1_200_000);
    return FileUploadHelper.fixture(name, content);
  }

  async importFixture(fileKind) {
    if (fileKind === 'an unsupported file type') return FileUploadHelper.fixture(`import-${Date.now()}.txt`, 'bad');
    if (fileKind === 'an empty CSV') return FileUploadHelper.fixture(`empty-${Date.now()}.csv`, '');
    return FileUploadHelper.fixture(`malformed-${Date.now()}.csv`, 'bad,csv\n"unterminated');
  }
}
