import { Given, Then, When } from '@cucumber/cucumber';

When('the administrator creates a unique leave type', async function () {
  await this.app.leave.createLeaveType();
});

When('the administrator updates the leave type', async function () {
  await this.app.leave.updateLeaveType();
});

Then('the changed leave type should be listed', async function () {
  await this.app.leave.assertLeaveTypeListed();
});

When('the administrator confirms deletion of the leave type', async function () {
  await this.app.leave.deleteLeaveType();
});

Then('the leave type should no longer be listed', async function () {
  await this.app.leave.assertLeaveTypeMissing();
});

Given('an active employee and leave type exist', async function () {
  await this.app.pim.createEmployeeWithoutAccount();
  await this.app.leave.createLeaveType();
});

When('the administrator grants {string} days for the current leave period', async function (days) {
  await this.app.leave.grantEntitlement(days);
});

Then('the employee balance should increase by {string} days', async function (days) {
  await this.app.leave.assertEmployeeBalance(days);
});

When('the administrator submits an entitlement with {string}', async function (condition) {
  await this.app.leave.submitInvalidEntitlement(condition);
});

Then('the entitlement should not be saved', async function () {
  await this.app.leave.assertEntitlementNotSaved();
});

Given('an employee has sufficient leave entitlement', async function () {
  await this.app.pim.createEmployeeWithLogin();
  await this.app.leave.createLeaveType();
  await this.app.leave.grantEntitlement('2');
});

Given('the employee submits a valid future leave request', async function () {
  await this.app.pim.signInAsCurrentEmployee();
  await this.app.leave.submitFutureLeaveRequest();
});

When('the manager {string} the pending request', async function (decision) {
  await this.app.auth.loginAs('admin');
  await this.app.leave.processPendingRequest(decision);
});

Then('the request status should become {string}', async function (status) {
  await this.app.leave.assertRequestStatus(status);
});

Then('the employee should see the same status in My Leave', async function () {
  await this.app.pim.signInAsCurrentEmployee();
  await this.app.leave.assertEmployeeSeesStatus();
});

Given('an employee has insufficient leave entitlement', async function () {
  await this.app.pim.createEmployeeWithLogin();
  await this.app.leave.createLeaveType();
});

When('the employee requests more leave than the available balance', async function () {
  await this.app.pim.signInAsCurrentEmployee();
  await this.app.leave.requestMoreThanBalance();
});

Then('the request should not be submitted', async function () {
  await this.app.leave.assertLeaveNotSubmitted();
});

Then('an insufficient-balance message should be displayed', async function () {
  await this.app.leave.assertInsufficientBalanceMessage();
});

When('the employee submits leave with {string}', async function (condition) {
  await this.app.leave.submitLeaveWith(condition);
});

Then('the leave request should not be submitted', async function () {
  await this.app.leave.assertLeaveNotSubmitted();
});

Given('leave requests exist across employees, types, statuses, dates, and sub-units', async function () {
  await this.app.leave.filterLeaveList();
});

When('the administrator filters Leave List by all supported criteria', async function () {
  await this.app.leave.filterLeaveList();
});

Then('every returned request should match all selected filters', async function () {
  await this.app.leave.assertLeaveListResults();
});

Then('all leave filters should return to their defaults', async function () {
  await this.app.leave.assertLeaveFiltersReset();
});

When('the user opens administrative leave routes directly', async function () {
  await this.app.leave.openAdministrativeRoutesDirectly();
});

Then('administrative leave data should not be displayed', async function () {
  await this.app.leave.assertAdministrativeLeaveProtected();
});
