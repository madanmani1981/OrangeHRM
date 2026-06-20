import { Given, Then, When } from '@cucumber/cucumber';

Given('an employee without a system account exists', async function () {
  await this.app.pim.createEmployeeWithoutAccount();
});

Given('an ESS user is logged in', async function () {
  await this.app.auth.ensureAdministrator();
  await this.app.pim.createEmployeeWithLogin();
  await this.app.pim.signInAsCurrentEmployee();
});

When('the administrator creates an enabled {string} user with a unique username', async function (role) {
  await this.app.admin.createSystemUser(role);
});

Then('the user should be found by username, role, employee, and status', async function () {
  await this.app.admin.assertSystemUserFound();
});

When('the administrator changes the user status', async function () {
  await this.app.admin.changeUserStatus();
});

When('the administrator confirms deletion of the user', async function () {
  await this.app.admin.deleteSystemUser();
});

Then('the user should not be found', async function () {
  await this.app.admin.assertSystemUserNotFound();
});

When('the administrator submits a system user with {string}', async function (condition) {
  await this.app.admin.submitInvalidSystemUser(condition);
});

Then('the account should not be saved', async function () {
  await this.app.common.assert.hasUrl(/admin\/saveSystemUser|admin\/viewSystemUsers/);
});

Given('system users with different roles and statuses exist', async function () {
  await this.app.admin.seedUsersForSearch();
});

When('the administrator searches by username, role, employee, and status', async function () {
  await this.app.admin.searchByAllUserFilters();
});

Then('every returned user should match all filters', async function () {
  await this.app.admin.assertUserFiltersMatch();
});

Then('all user filters should return to their defaults', async function () {
  await this.app.admin.assertUserFiltersReset();
});

When('the administrator creates a unique record in {string}', async function (catalog) {
  await this.app.admin.createCatalogRecord(catalog);
});

When('the administrator updates the record', async function () {
  if (this.app.claim.hasActiveCatalogRecord()) {
    await this.app.claim.updateRecord();
    return;
  }
  await this.app.admin.updateCatalogRecord();
});

When('the administrator confirms deletion of the record', async function () {
  if (this.app.claim.hasActiveCatalogRecord()) {
    await this.app.claim.deleteRecord();
    return;
  }
  await this.app.admin.deleteCatalogRecord();
});

Then('the record should no longer be listed', async function () {
  if (this.app.claim.hasActiveCatalogRecord()) {
    await this.app.claim.assertRecordMissing();
    return;
  }
  await this.app.admin.assertCatalogRecordMissing();
});

When('the administrator adds a record without a name in {string}', async function (catalog) {
  await this.app.admin.addCatalogWithoutName(catalog);
});

When('the administrator creates a location with a unique name and valid address', async function () {
  await this.app.admin.createLocation();
});

Then('the location should be found by its search filters', async function () {
  await this.app.admin.assertLocationFound();
});

When('the administrator updates the location', async function () {
  await this.app.admin.updateLocation();
});

Then('the changed location details should be displayed', async function () {
  await this.app.admin.assertLocationUpdated();
});

When('the administrator confirms deletion of the location', async function () {
  await this.app.admin.deleteLocation();
});

Then('the location should not be found', async function () {
  await this.app.admin.assertLocationMissing();
});

When('the user opens an Admin route directly', async function () {
  await this.app.admin.openDirectAdminRoute();
});

Then('administrative data should not be displayed', async function () {
  await this.app.admin.assertAdminDataProtected();
});

Then('the user should be denied access or redirected', async function () {
  await this.app.admin.assertDeniedOrRedirected();
});
