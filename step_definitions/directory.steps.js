import { Given, Then, When } from '@cucumber/cucumber';

Given('an authenticated user has opened Directory', async function () {
  await this.app.auth.ensureAdministrator();
  await this.app.directory.openDirectory();
});

Given('directory employees exist for the criterion', async function () {
  await this.app.directory.seedCriterion();
});

When('the user searches by {string}', async function (criterion) {
  await this.app.directory.searchByCriterion(criterion);
});

Then('every returned employee card should match the selected criterion', async function () {
  await this.app.directory.assertResultsMatchCriterion();
});

Given('an employee has a known name, job title, and location', async function () {
  await this.app.directory.seedKnownEmployee();
});

When('the user searches with all three filters', async function () {
  await this.app.directory.searchAllFilters();
});

Then('only matching employee cards should be displayed', async function () {
  await this.app.directory.assertOnlyMatchingCards();
});

When('the user resets the search', async function () {
  await this.app.directory.resetSearch();
});

Then('all directory filters should return to their defaults', async function () {
  await this.app.directory.assertFiltersReset();
});

When('the user searches for {string}', async function (name) {
  await this.app.directory.searchUnknownEmployee(name);
});

Then('no records should be found', async function () {
  await this.app.directory.assertNoRecords();
});

Given('an employee has been terminated', async function () {
  await this.app.directory.seedTerminatedEmployee();
});

When('the user searches Directory for that employee', async function () {
  await this.app.directory.searchTerminatedEmployee();
});

Then('the terminated employee should not be displayed', async function () {
  await this.app.directory.assertTerminatedEmployeeHidden();
});

Given('Directory contains more results than one page', async function () {
  await this.app.directory.ensureMultiplePages();
});

When('the user moves to the next page', async function () {
  await this.app.directory.nextPage();
});

Then('a different set of employee cards should be displayed', async function () {
  await this.app.directory.assertDifferentCards();
});

When('the user returns to the previous page', async function () {
  await this.app.directory.previousPage();
});

Then('the original employee cards should be displayed', async function () {
  await this.app.directory.assertOriginalCards();
});
