import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';

const catalogRoutes = {
  'Job Titles': '/web/index.php/admin/viewJobTitleList',
  'Employment Statuses': '/web/index.php/admin/employmentStatus',
  Skills: '/web/index.php/admin/viewSkills',
  Education: '/web/index.php/admin/viewEducation',
  Licenses: '/web/index.php/admin/viewLicenses',
  Languages: '/web/index.php/admin/viewLanguages',
  Memberships: '/web/index.php/admin/membership',
  Nationalities: '/web/index.php/admin/nationality',
};

const catalogHeadings = {
  'Job Titles': 'Job Titles',
  'Employment Statuses': 'Employment Status',
  Skills: 'Skills',
  Education: 'Education',
  Licenses: 'Licenses',
  Languages: 'Languages',
  Memberships: 'Memberships',
  Nationalities: 'Nationalities',
};

export class AdminPage extends BasePage {
  async openUsers() {
    await this.openAndWait('/web/index.php/admin/viewSystemUsers', this.page.getByRole('heading', { name: 'System Users' }));
  }

  async createSystemUser(role) {
    const employee = this.context.get('employee');
    const user = {
      role,
      employeeName: employee.displayName,
      username: RandomData.token('user').slice(0, 35),
      password: employee.password,
      status: 'Enabled',
    };
    this.context.set('systemUser', user);

    await this.openUsers();
    await this.add();
    await this.form.choose('User Role', role);
    await this.form.autocomplete('Employee Name', user.employeeName);
    await this.form.choose('Status', user.status);
    await this.form.fill('Username', user.username);
    await this.form.fill('Password', user.password);
    await this.form.fill('Confirm Password', user.password);
    await this.save();
  }

  async submitInvalidSystemUser(condition) {
    await this.openUsers();
    await this.add();
    if (condition === 'mandatory fields empty') {
      await this.save();
      return;
    }

    const password = 'Aa1!ValidPass';
    await this.form.choose('User Role', 'ESS');
    await this.form.choose('Status', 'Enabled');
    await this.form.fill('Username', condition === 'an existing username' ? 'Admin' : RandomData.token('bad'));
    await this.form.fill('Password', password);
    await this.form.fill('Confirm Password', condition === 'mismatched passwords' ? 'Aa1!OtherPass' : password);

    if (condition === 'an employee not selected') {
      await this.form.field('Employee Name').fill('No Employee Selected');
    } else {
      await this.form.autocomplete('Employee Name', 'a');
    }
    await this.save();
  }

  async assertSystemUserFound() {
    const user = this.context.get('systemUser');
    await this.searchUser(user);
    await this.table.contains(user.username);
    await expect(this.table.rowContaining(user.username)).toContainText(user.role);
    await expect(this.table.rowContaining(user.username)).toContainText(user.status);
  }

  async changeUserStatus() {
    const user = this.context.get('systemUser');
    await this.searchUser(user);
    await this.table.action(user.username, 'Edit');
    user.status = user.status === 'Enabled' ? 'Disabled' : 'Enabled';
    await this.form.choose('Status', user.status);
    await this.save();
  }

  async deleteSystemUser() {
    const user = this.context.get('systemUser');
    await this.searchUser(user);
    await this.table.action(user.username, 'Delete');
    await this.feedback.confirm();
  }

  async assertSystemUserNotFound() {
    const user = this.context.get('systemUser');
    await this.searchUser(user);
    await this.assertNoRecordsOrMissing(user.username);
  }

  async seedUsersForSearch() {
    await this.openUsers();
    const rows = await this.table.texts();
    const row = rows.find((text) => text.includes('Admin')) ?? rows[0];
    this.context.set('systemUserSearchRow', row);
  }

  async searchByAllUserFilters() {
    await this.openUsers();
    await this.form.fill('Username', 'Admin');
    await this.form.choose('User Role', 'Admin');
    await this.form.choose('Status', 'Enabled');
    await this.search();
  }

  async assertUserFiltersMatch() {
    await expect(this.table.rows().first()).toContainText('Admin');
  }

  async resetUserSearch() {
    await this.reset();
  }

  async assertUserFiltersReset() {
    await expect(this.form.field('Username')).toHaveValue('');
  }

  async createCatalogRecord(catalog) {
    const record = {
      catalog,
      name: RandomData.name(catalog.replace(/\s/g, '')).slice(0, 50),
      updatedName: RandomData.name('Updated').slice(0, 50),
    };
    this.context.set('catalogRecord', record);
    await this.openCatalog(catalog);
    await this.add();
    await this.form.fill('Name', record.name);
    await this.fillOptionalCatalogFields(catalog);
    await this.save();
  }

  async updateCatalogRecord() {
    const record = this.context.get('catalogRecord');
    await this.openCatalog(record.catalog);
    await this.table.action(record.name, 'Edit');
    await this.form.field('Name').fill(record.updatedName);
    await this.save();
    record.name = record.updatedName;
  }

  async deleteCatalogRecord() {
    const record = this.context.get('catalogRecord');
    await this.openCatalog(record.catalog);
    await this.table.action(record.name, 'Delete');
    await this.feedback.confirm();
  }

  async assertCatalogRecordMissing() {
    const record = this.context.get('catalogRecord');
    await this.openCatalog(record.catalog);
    await this.assertNoRecordsOrMissing(record.name);
  }

  async addCatalogWithoutName(catalog) {
    await this.openCatalog(catalog);
    await this.add();
    await this.save();
  }

  async createLocation() {
    const location = {
      name: RandomData.name('Location').slice(0, 50),
      city: 'Chennai',
      province: 'Tamil Nadu',
      zip: '600001',
      phone: '0441234567',
      address: 'Automation Street',
      updatedCity: 'Bengaluru',
    };
    this.context.set('location', location);
    await this.openAndWait('/web/index.php/admin/viewLocations', this.page.getByRole('heading', { name: 'Locations' }));
    await this.add();
    await this.form.fill('Name', location.name);
    await this.form.fill('City', location.city);
    await this.form.fill('State/Province', location.province);
    await this.form.fill('Zip/Postal Code', location.zip);
    await this.form.choose('Country', 'India');
    await this.form.fill('Phone', location.phone);
    await this.form.group('Address').locator('textarea').fill(location.address);
    await this.save();
  }

  async assertLocationFound() {
    const location = this.context.get('location');
    await this.openAndWait('/web/index.php/admin/viewLocations', this.page.getByRole('heading', { name: 'Locations' }));
    await this.form.fill('Name', location.name);
    await this.form.fill('City', location.city);
    await this.search();
    await this.table.contains(location.name);
  }

  async updateLocation() {
    const location = this.context.get('location');
    await this.assertLocationFound();
    await this.table.action(location.name, 'Edit');
    await this.form.field('City').fill(location.updatedCity);
    await this.save();
  }

  async assertLocationUpdated() {
    const location = this.context.get('location');
    await this.openAndWait('/web/index.php/admin/viewLocations', this.page.getByRole('heading', { name: 'Locations' }));
    await this.form.fill('Name', location.name);
    await this.form.fill('City', location.updatedCity);
    await this.search();
    await this.table.contains(location.name);
  }

  async deleteLocation() {
    const location = this.context.get('location');
    await this.assertLocationUpdated();
    await this.table.action(location.name, 'Delete');
    await this.feedback.confirm();
  }

  async assertLocationMissing() {
    const location = this.context.get('location');
    await this.openAndWait('/web/index.php/admin/viewLocations', this.page.getByRole('heading', { name: 'Locations' }));
    await this.form.fill('Name', location.name);
    await this.search();
    await this.assertNoRecordsOrMissing(location.name);
  }

  async openDirectAdminRoute() {
    await this.open('/web/index.php/admin/viewSystemUsers');
  }

  async assertAdminDataProtected() {
    await expect(this.page.getByText('System Users', { exact: false })).toHaveCount(0);
  }

  async assertDeniedOrRedirected() {
    await expect(this.page).not.toHaveURL(/admin\/viewSystemUsers/);
  }

  async searchUser(user) {
    await this.openUsers();
    await this.form.fill('Username', user.username);
    await this.form.choose('User Role', user.role);
    await this.form.choose('Status', user.status);
    await this.search();
  }

  async openCatalog(catalog) {
    await this.openAndWait(
      catalogRoutes[catalog],
      this.page.getByRole('heading', { name: catalogHeadings[catalog] }),
    );
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async fillOptionalCatalogFields(catalog) {
    if (catalog === 'Job Titles') {
      await this.form.group('Job Description').locator('textarea').fill('Created by automation');
    }
  }

  async assertNoRecordsOrMissing(value) {
    const noRecords = this.page.getByText('No Records Found', { exact: false });
    try {
      await noRecords.waitFor({ timeout: 3000 });
    } catch {
      await this.table.notContains(value);
    }
  }
}
