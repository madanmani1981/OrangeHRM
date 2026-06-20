import { Given, Then, When } from '@cucumber/cucumber';

Given('the Employee List is open', async function () {
  await this.app.pim.openEmployeeList();
});

When('the administrator creates an employee with a unique identity', async function () {
  await this.app.pim.createEmployee();
});

Then('the employee should be found by name and employee id', async function () {
  await this.app.pim.assertEmployeeFound();
});

When('the administrator updates the employee personal and job details', async function () {
  await this.app.pim.updatePersonalAndJobDetails();
});

Then('the changed employee details should persist', async function () {
  await this.app.pim.assertChangedDetailsPersist();
});

When('the administrator confirms deletion of the employee', async function () {
  await this.app.pim.deleteEmployee();
});

Then('the employee should not be found', async function () {
  await this.app.pim.assertEmployeeMissing();
});

When(
  'the administrator creates an employee with enabled login details and a unique username',
  async function () {
    await this.app.pim.createEmployeeWithLogin();
  },
);

Then('the employee and system user should be saved', async function () {
  await this.app.pim.assertEmployeeAndSystemUserSaved();
});

Then('the new user should be able to sign in', async function () {
  await this.app.pim.assertNewUserCanSignIn();
});

When('the administrator submits an employee with {string}', async function (condition) {
  await this.app.pim.submitInvalidEmployee(condition);
});

Then('the employee should not be saved', async function () {
  await this.app.common.assert.hasUrl(/pim\/addEmployee|pim\/viewPersonalDetails/);
});

Given('employees exist across job titles, statuses, supervisors, and sub-units', async function () {
  await this.app.pim.seedEmployeesForSearch();
});

When(
  'the administrator searches by employee name, id, status, supervisor, job title, and sub-unit',
  async function () {
    await this.app.pim.searchByAllEmployeeFilters();
  },
);

Then('every returned employee should match all selected filters', async function () {
  await this.app.pim.assertEmployeeFiltersMatch();
});

Then('all employee filters should return to their defaults', async function () {
  await this.app.pim.assertEmployeeFiltersReset();
});

When('the administrator adds an employee with {string} as the photograph', async function (file) {
  await this.app.pim.addEmployeeWithPhoto(file);
});

Then('the photograph outcome should be {string}', async function (outcome) {
  await this.app.pim.assertPhotographOutcome(outcome);
});

When('the administrator downloads the Data Import template', async function () {
  await this.app.pim.downloadImportTemplate();
});

Then('a CSV template should be downloaded', async function () {
  await this.app.pim.assertCsvTemplateDownloaded();
});

When('the administrator uploads a valid employee CSV based on the template', async function () {
  await this.app.pim.uploadValidEmployeeCsv();
});

Then('the import result should report the processed records', async function () {
  await this.app.pim.assertImportProcessed();
});

Then('imported employees should be available in Employee List', async function () {
  await this.app.pim.assertImportedEmployeesAvailable();
});

When('the administrator imports {string}', async function (file) {
  await this.app.pim.importFile(file);
});

Then('the file should not create employee records', async function () {
  await this.app.pim.assertImportDidNotCreateEmployees();
});

Then('the import result should be {string}', async function (result) {
  await this.app.common.assertValidationResult(result);
});
