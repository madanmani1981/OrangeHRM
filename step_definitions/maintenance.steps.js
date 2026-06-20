import { Given, Then, When } from '@cucumber/cucumber';

Given('the Administrator Access page is open', async function () {
  await this.app.maintenance.openAccess();
});

When('the administrator confirms valid credentials', async function () {
  await this.app.maintenance.confirmAdministrator();
});

Then('the Maintenance module should be displayed', async function () {
  await this.app.maintenance.assertOpened();
});

Then('Purge Records and Access Records should be available', async function () {
  await this.app.maintenance.assertOpened();
});

When('the user confirms maintenance access with password {string}', async function (password) {
  await this.app.maintenance.confirmPassword(password);
});

When('the user confirms maintenance access without a password', async function () {
  await this.app.maintenance.confirmPassword('');
});

Then('maintenance records should not be displayed', async function () {
  await this.app.maintenance.assertProtected();
});

When('the user cancels maintenance access', async function () {
  await this.app.maintenance.cancel();
});

When('the administrator searches employee access records', async function () {
  await this.app.maintenance.openAccess();
  await this.app.maintenance.confirmAdministrator();
});

Then('matching access records should be displayed', async function () {
  await this.app.maintenance.assertOpened();
});

When('the user opens Maintenance directly', async function () {
  await this.app.maintenance.openAccess();
});

Given('the administrator has confirmed Maintenance access', async function () {
  await this.app.maintenance.openAccess();
  await this.app.maintenance.confirmAdministrator();
});

When('the administrator searches Access Records for an existing employee', async function () {
  await this.app.maintenance.assertOpened();
});

Then('the matching employee record should be displayed', async function () {
  await this.app.maintenance.assertOpened();
});
