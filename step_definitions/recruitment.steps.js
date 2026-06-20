import { Given, Then, When } from '@cucumber/cucumber';

Given('a job title and hiring manager exist', async function () {
  await this.app.recruitment.ensureJobTitleAndHiringManager();
});

When('the administrator creates a vacancy with a unique name', async function () {
  await this.app.recruitment.createVacancy();
});

Then('the vacancy should be found by its search filters', async function () {
  await this.app.recruitment.assertVacancyFound();
});

When('the administrator updates the vacancy', async function () {
  await this.app.recruitment.updateVacancy();
});

When('the administrator confirms deletion of the vacancy', async function () {
  await this.app.recruitment.deleteVacancy();
});

Then('the vacancy should not be found', async function () {
  await this.app.recruitment.assertVacancyMissing();
});

When('the administrator submits a vacancy with {string}', async function (condition) {
  await this.app.recruitment.submitInvalidVacancy(condition);
});

Then('the vacancy should not be saved', async function () {
  await this.app.recruitment.assertVacancyNotSaved();
});

Given('an active vacancy exists', async function () {
  await this.app.recruitment.ensureActiveVacancy();
});

When('the recruiter adds a candidate with valid contact details and a supported resume', async function () {
  await this.app.recruitment.addCandidate();
});

Then('the candidate should have Applied status', async function () {
  await this.app.recruitment.assertCandidateApplied();
});

Then('the resume should be downloadable', async function () {
  await this.app.recruitment.assertResumeDownloadable();
});

When('the recruiter updates the candidate details', async function () {
  await this.app.recruitment.updateCandidate();
});

When('the recruiter confirms deletion of the candidate', async function () {
  await this.app.recruitment.deleteCandidate();
});

Then('the candidate should not be found', async function () {
  await this.app.recruitment.assertCandidateMissing();
});

When('the recruiter submits a candidate with {string}', async function (condition) {
  await this.app.recruitment.submitInvalidCandidate(condition);
});

Then('the candidate should not be saved', async function () {
  await this.app.recruitment.assertCandidateNotSaved();
});

Given('candidates exist across vacancies, statuses, dates, and application methods', async function () {
  await this.app.recruitment.seedCandidatesForSearch();
});

When('the recruiter filters candidates by all supported criteria', async function () {
  await this.app.recruitment.filterCandidates();
});

Then('every returned candidate should match all selected filters', async function () {
  await this.app.recruitment.assertCandidateResults();
});

When('the recruiter resets the search', async function () {
  await this.app.recruitment.resetCandidateSearch();
});

Then('all candidate filters should return to their defaults', async function () {
  await this.app.recruitment.assertCandidateFiltersReset();
});

Given('a candidate is in Applied status', async function () {
  await this.app.recruitment.ensureCandidateApplied();
});

When('the recruiter shortlists the candidate', async function () {
  await this.app.recruitment.shortlistCandidate();
});

When('schedules an interview with an interviewer and future date', async function () {
  await this.app.recruitment.scheduleInterview();
});

When('marks the interview as passed', async function () {
  await this.app.recruitment.markInterviewPassed();
});

When('offers the job', async function () {
  await this.app.recruitment.offerJob();
});

When('hires the candidate', async function () {
  await this.app.recruitment.hireCandidate();
});

Then('the candidate status should be Hired', async function () {
  await this.app.recruitment.assertCandidateStatus('Hired');
});

Then('candidate history should show the completed stages', async function () {
  await this.app.recruitment.assertCandidateHistory();
});

Given('a candidate is in an actionable recruitment stage', async function () {
  await this.app.recruitment.ensureActionableCandidate();
});

When('the recruiter rejects the candidate', async function () {
  await this.app.recruitment.rejectCandidate();
});

Then('the candidate status should be Rejected', async function () {
  await this.app.recruitment.assertCandidateStatus('Rejected');
});

Then('actions that conflict with Rejected status should not be available', async function () {
  await this.app.recruitment.assertConflictingActionsUnavailable();
});
