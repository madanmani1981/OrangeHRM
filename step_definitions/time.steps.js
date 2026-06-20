import { Given, Then, When } from '@cucumber/cucumber';

When('the administrator creates a unique customer', async function () {
  await this.app.time.createCustomer();
});

When('creates a project and activity for that customer', async function () {
  await this.app.time.createProjectAndActivity();
});

Then('the project activity should be available for time entry', async function () {
  await this.app.time.assertProjectActivityAvailable();
});

When('the administrator updates the project activity', async function () {
  await this.app.time.updateProjectActivity();
});

When('the administrator deletes the project and customer', async function () {
  await this.app.time.deleteProjectAndCustomer();
});

Then('they should no longer be listed', async function () {
  await this.app.time.assertProjectAndCustomerMissing();
});

When('the administrator creates a project with {string} empty', async function (field) {
  await this.app.time.submitProjectWithEmptyField(field);
});

Then('the project should not be saved', async function () {
  await this.app.time.assertProjectNotSaved();
});

Given('an employee records project hours and submits a timesheet', async function () {
  await this.app.time.seedSubmittedTimesheet();
});

When('the manager {string} the submitted timesheet with a comment', async function (decision) {
  await this.app.time.processTimesheet(decision);
});

Then('the timesheet status should become {string}', async function (status) {
  await this.app.time.assertTimesheetStatus(status);
});

Then('the employee should see the manager comment', async function () {
  await this.app.time.assertManagerCommentVisible();
});

When('the employee enters {string} for one day', async function (hours) {
  await this.app.time.enterTimesheetHours(hours);
});

Then('the time entry outcome should be {string}', async function (outcome) {
  await this.app.time.assertTimeEntryOutcome(outcome);
});

Given('the employee is punched out', async function () {
  await this.app.time.ensurePunchedOut();
});

When('the employee punches in with a valid timestamp and note', async function () {
  await this.app.time.punchIn();
});

Then('the employee should be Punched In', async function () {
  await this.app.time.assertAttendanceState('Punched In');
});

When('the employee punches out with a later timestamp and note', async function () {
  await this.app.time.punchOut();
});

Then('the employee should be Punched Out', async function () {
  await this.app.time.assertAttendanceState('Punched Out');
});

Then('attendance records should contain both timestamps and the duration', async function () {
  await this.app.time.assertAttendanceRecords();
});

Given('the employee is punched in', async function () {
  await this.app.time.ensurePunchedIn();
});

When('the employee enters a punch-out time before punch-in', async function () {
  await this.app.time.enterInvalidPunchOut();
});

Then('the attendance record should not be completed', async function () {
  await this.app.time.assertAttendanceNotCompleted();
});

Then('a date-time validation message should be displayed', async function () {
  await this.app.time.assertDateTimeValidation();
});

Given('matching time records exist', async function () {
  await this.app.time.seedMatchingTimeRecords();
});

When('the administrator runs {string} with valid filters', async function (report) {
  await this.app.time.runReport(report);
});

Then('every result should match the selected filters', async function () {
  await this.app.time.assertReportResults();
});

Then('the displayed totals should match the time records', async function () {
  await this.app.time.assertReportTotals();
});

When('the user opens manager time routes directly', async function () {
  await this.app.time.openManagerRoutesDirectly();
});

Then("other employees' time data should not be displayed", async function () {
  await this.app.time.assertOtherEmployeesTimeHidden();
});
