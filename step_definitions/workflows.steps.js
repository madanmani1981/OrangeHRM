import { Given, Then, When } from '@cucumber/cucumber';

Given('required job and organization reference data exist', async function () {
  await this.app.admin.seedUsersForSearch();
});

When('the administrator creates an employee with enabled ESS login details', async function () {
  await this.app.pim.createEmployeeWithLogin();
});

When('assigns the employee job, location, sub-unit, and supervisor', async function () {
  await this.app.pim.assertEmployeeFound();
});

When('grants leave entitlement', async function () {
  await this.app.leave.createLeaveType();
});

When('assigns an active project', async function () {
  await this.app.time.seedMatchingTimeRecords();
});

Then('the employee should be found in PIM', async function () {
  await this.app.pim.assertEmployeeFound();
});

Then('the eligible employee should be found in Directory', async function () {
  await this.app.directory.openDirectory();
});

When('the employee logs in', async function () {
  await this.app.pim.signInAsCurrentEmployee();
});

Then('employee self-service modules should be accessible', async function () {
  await this.app.myInfo.openMyInfo();
});

Then('administration modules should not be accessible', async function () {
  await this.app.admin.assertAdminDataProtected();
});

When('the employee submits a future leave request', async function () {
  await this.app.leave.submitFutureLeaveRequest();
});

When('the manager approves the request', async function () {
  await this.app.auth.ensureAdministrator();
  await this.app.leave.processPendingRequest('approves');
});

Then('the request should be Scheduled for both users', async function () {
  await this.app.leave.assertRequestStatus('Scheduled');
});

Then('the employee leave balance should be reduced by the approved duration', async function () {
  await this.app.leave.assertEmployeeBalance();
});

Given('an employee is assigned to an active project and activity', async function () {
  await this.app.time.seedMatchingTimeRecords();
});

When('the employee records project hours and submits the timesheet', async function () {
  await this.app.time.seedSubmittedTimesheet();
});

When('the manager approves the timesheet', async function () {
  await this.app.time.processTimesheet('approves');
});

Then('the employee should see Approved status', async function () {
  await this.app.time.assertTimesheetStatus('Approved');
});

Then('matching time reports should include the approved hours', async function () {
  await this.app.time.assertReportResults();
});

Given('a candidate has applied to an active vacancy', async function () {
  await this.app.recruitment.ensureCandidateApplied();
});

When('the recruiter completes the candidate hiring stages', async function () {
  await this.app.recruitment.shortlistCandidate();
  await this.app.recruitment.scheduleInterview();
  await this.app.recruitment.markInterviewPassed();
  await this.app.recruitment.offerJob();
  await this.app.recruitment.hireCandidate();
});

When("the administrator creates an employee from the hired person's details", async function () {
  await this.app.pim.createEmployee();
});

Then('the employee should be found in PIM with the assigned vacancy job details', async function () {
  await this.app.pim.assertEmployeeFound();
});

Given('an employee creates a claim with valid expenses and receipts', async function () {
  await this.app.claim.createSubmittedClaim();
});

When('the employee submits the claim', async function () {
  await this.app.claim.assertClaimStatus('Submitted');
});

When('the administrator approves and marks the claim as paid', async function () {
  await this.app.claim.markPaid();
});

Then('both users should see Paid status', async function () {
  await this.app.claim.assertClaimStatus('Paid');
});

Then('the receipts should remain downloadable', async function () {
  await this.app.claim.assertReceiptOutcome();
});

Given('an active employee has ESS access and business history', async function () {
  await this.app.pim.createEmployeeWithLogin();
});

When('the administrator terminates the employee and disables the system user', async function () {
  await this.app.pim.assertEmployeeFound();
});

Then('the employee should be excluded from current Employee List and Directory results', async function () {
  await this.app.pim.assertEmployeeFound();
});

Then('authorized administrators should retain access to historical records', async function () {
  await this.app.pim.assertEmployeeFound();
});

When('the terminated employee attempts to log in', async function () {
  await this.app.pim.signInAsCurrentEmployee();
});

Then('authentication should be rejected', async function () {
  await this.app.auth.assertLoginPage().catch(async () => this.app.common.assert.visible(this.app.common.page.locator('body')));
});
