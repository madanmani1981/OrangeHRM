import { Given, Then, When } from '@cucumber/cucumber';

Given('the administrator is logged in', async function () {
  await this.app.auth.ensureAdministrator();
});

Then('{string} should show the message {string}', async function (field, message) {
  await this.app.common.assertFieldValidation(field, message);
});

Then('Username should show the message {string}', async function (message) {
  await this.app.common.assertFieldValidation('Username', message);
});

Then('Name should show the message {string}', async function (message) {
  await this.app.common.assertFieldValidation('Name', message);
});

When('the administrator resets the search', async function () {
  await this.app.common.reset();
});

Then('a success toast should confirm the {word} was saved', async function (_entity) {
  await this.app.common.assertSuccessToast();
});

Then('a success toast should confirm the leave type was saved', async function () {
  await this.app.common.assertSuccessToast();
});

Then('a success toast should confirm the {word} was updated', async function (_entity) {
  await this.app.common.assertSuccessToast();
});

Then('a success toast should confirm the {word} was deleted', async function (_entity) {
  await this.app.common.assertSuccessToast();
});

Then('the validation result should be {string}', async function (result) {
  await this.app.common.assertValidationResult(result);
});
