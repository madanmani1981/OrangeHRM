import { Given, Then, When } from '@cucumber/cucumber';

When('the administrator creates a unique record in Claim {string}', async function (catalog) {
  await this.app.claim.createConfigRecord(catalog);
});

When('the administrator adds a Claim {string} record without a name', async function (catalog) {
  await this.app.claim.addConfigWithoutName(catalog);
});

Given('an employee creates a claim with valid expenses and submits it', async function () {
  await this.app.claim.createSubmittedClaim();
});

When('the administrator {string} the submitted claim', async function (decision) {
  await this.app.claim.processClaim(decision);
});

Then('the claim status should become {string}', async function (status) {
  await this.app.claim.assertClaimStatus(status);
});

Then('the employee should see the same status in My Claims', async function () {
  await this.app.claim.assertMyClaimsStatus();
});

Given('an employee claim is Approved', async function () {
  await this.app.claim.createSubmittedClaim();
  await this.app.claim.assertClaimStatus('Approved');
});

When('the administrator marks the claim as paid', async function () {
  await this.app.claim.markPaid();
});

Then('the claim status should become Paid', async function () {
  await this.app.claim.assertClaimStatus('Paid');
});

Then('the employee should see Paid status in My Claims', async function () {
  await this.app.claim.assertMyClaimsStatus();
});

When('the employee adds an expense with {string}', async function (condition) {
  await this.app.claim.addInvalidExpense(condition);
});

Then('the expense should not be saved', async function () {
  await this.app.claim.assertExpenseNotSaved();
});

When('the employee adds an expense with {string} as the receipt', async function (file) {
  await this.app.claim.addReceipt(file);
});

Then('the receipt outcome should be {string}', async function (outcome) {
  await this.app.claim.assertReceiptOutcome(outcome);
});

Given('claims exist across employees, events, statuses, and dates', async function () {
  await this.app.claim.filterClaims();
});

When('the administrator filters claims by all supported criteria', async function () {
  await this.app.claim.filterClaims();
});

Then('every returned claim should match all selected filters', async function () {
  await this.app.claim.assertClaimResults();
});

Then('all claim filters should return to their defaults', async function () {
  await this.app.claim.assertClaimFiltersReset();
});

When("the user opens another employee's claim directly", async function () {
  await this.app.claim.openOtherEmployeeClaim();
});

Then("the other employee's claim details should not be displayed", async function () {
  await this.app.claim.assertOtherClaimHidden();
});
