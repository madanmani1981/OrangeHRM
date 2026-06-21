import { Given, Then, When } from '@cucumber/cucumber';

Given('a job title exists', async function () {
  await this.app.performance.ensureJobTitle();
});

When('the administrator creates a unique KPI with valid ratings', async function () {
  await this.app.performance.createKpi();
});

When('the administrator updates the KPI', async function () {
  await this.app.performance.updateKpi();
});

Then('the changed KPI should be listed', async function () {
  await this.app.performance.assertKpiListed();
});

When('the administrator confirms deletion of the KPI', async function () {
  await this.app.performance.deleteKpi();
});

Then('the KPI should no longer be listed', async function () {
  await this.app.performance.assertKpiMissing();
});

When('the administrator submits a KPI with {string}', async function (condition) {
  await this.app.performance.submitInvalidKpi(condition);
});

Then('the KPI should not be saved', async function () {
  await this.app.performance.assertKpiNotSaved();
});

Given('an active employee and reviewer exist', async function () {
  await this.app.performance.seedEmployeeAndReviewer();
});

When('the administrator creates a performance tracker', async function () {
  await this.app.performance.createTracker();
});

Then('the tracker should be available to its assigned employee', async function () {
  await this.app.performance.assertTrackerAvailable();
});

When('the employee adds a tracker log with a rating and comment', async function () {
  await this.app.performance.addTrackerLog();
});

Then('the log should appear in tracker history', async function () {
  await this.app.performance.assertTrackerLog();
});

Given('KPIs and reviewers are configured for an employee', async function () {
  await this.app.performance.configureReview();
});

When('the administrator activates a review with valid dates', async function () {
  await this.app.performance.activateReview();
});

When('each assigned participant completes the required review actions', async function () {
  await this.app.performance.completeReviewActions();
});

Then('the review status should become Completed', async function () {
  await this.app.performance.assertReviewCompleted();
});

Then('the completed review should be found by employee and status', async function () {
  await this.app.performance.assertReviewResults();
});

When('the administrator creates a review with {string}', async function (condition) {
  await this.app.performance.submitInvalidReview(condition);
});

Then('the review should not be activated', async function () {
  await this.app.performance.assertReviewNotActivated();
});

Given('reviews exist across employees, jobs, sub-units, statuses, and dates', async function () {
  await this.app.performance.filterReviews();
});

When('the administrator filters reviews by all supported criteria', async function () {
  await this.app.performance.filterReviews();
});

Then('every returned review should match all selected filters', async function () {
  await this.app.performance.assertReviewResults();
});

Then('all review filters should return to their defaults', async function () {
  await this.app.performance.assertReviewFiltersReset();
});

When('the user opens Performance', async function () {
  await this.app.performance.openPerformanceAsUser();
});

Then('only assigned reviews and trackers should be accessible', async function () {
  await this.app.performance.assertAssignedOnly();
});

Then('KPI and tracker administration should not be available', async function () {
  await this.app.performance.assertAdministrationHidden();
});
