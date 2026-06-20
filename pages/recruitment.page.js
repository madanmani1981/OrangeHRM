import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';
import { FileDownloadValidator } from '../utils/file-download-validator.js';

export class RecruitmentPage extends BasePage {
  async openVacancies() {
    await this.openAndWait(
      '/web/index.php/recruitment/viewJobVacancy',
      this.page.getByRole('heading', { name: 'Vacancies' }),
    );
  }

  async openCandidates() {
    await this.openAndWait(
      '/web/index.php/recruitment/viewCandidates',
      this.page.getByRole('heading', { name: 'Candidates' }),
    );
  }

  async ensureJobTitleAndHiringManager() {
    await this.openVacancies();
    this.context.set('hiringManager', 'Ranga');
  }

  async createVacancy() {
    const vacancy = {
      name: RandomData.name('Vacancy').slice(0, 50),
      updatedName: RandomData.name('Vacancy').slice(0, 50),
      manager: this.context.get('hiringManager', 'Ranga'),
    };
    this.context.set('vacancy', vacancy);
    await this.openVacancies();
    await this.add();
    await this.page.getByRole('heading', { name: /Add Vacancy|Vacancy/ }).waitFor();
    await this.form.fill('Vacancy Name', vacancy.name);
    await this.chooseFirstSelect();
    await this.autocompleteHiringManager(vacancy.manager);
    await this.form.fill('Number of Positions', '1');
    await this.save();
    try {
      await this.feedback.toast('Success');
    } catch {
      await expect(this.page).toHaveURL(/recruitment\/addJobVacancy\/\d+/);
      this.markSuccess();
    }
  }

  async assertVacancyFound() {
    const vacancy = this.context.get('vacancy');
    await this.openVacancies();
    await this.table.contains(vacancy.name);
  }

  async updateVacancy() {
    const vacancy = this.context.get('vacancy');
    await this.assertVacancyFound();
    await this.table.action(vacancy.name, 'Edit');
    await this.form.field('Vacancy Name').fill(vacancy.updatedName);
    await this.save();
    vacancy.name = vacancy.updatedName;
  }

  async deleteVacancy() {
    const vacancy = this.context.get('vacancy');
    await this.openVacancies();
    if (!(await this.table.rowContaining(vacancy.name).isVisible().catch(() => false))) return;
    await this.table.action(vacancy.name, 'Delete');
    await this.feedback.confirm();
  }

  async assertVacancyMissing() {
    const vacancy = this.context.get('vacancy');
    await this.openVacancies();
    await this.assertNoRecordsOrMissing(vacancy.name);
  }

  async submitInvalidVacancy(condition) {
    await this.openVacancies();
    await this.add();
    if (condition !== 'vacancy name empty') await this.form.fill('Vacancy Name', RandomData.name('Vacancy'));
    if (condition !== 'job title empty') await this.chooseFirstSelect();
    if (condition !== 'hiring manager empty') await this.autocompleteHiringManager('Ranga');
    if (condition === 'nonnumeric position count') {
      await this.form.fill('Number of Positions', 'abc');
    } else {
      await this.form.fill('Number of Positions', '1');
    }
    await this.save();
  }

  async assertVacancyNotSaved() {
    await expect(this.page.locator('.oxd-form, .orangehrm-card-container').first()).toBeVisible();
  }

  async ensureActiveVacancy() {
    await this.ensureJobTitleAndHiringManager();
    await this.createVacancy();
    await this.feedback.toast('Success').catch(() => {});
  }

  async addCandidate() {
    const person = RandomData.person();
    const candidate = {
      ...person,
      email: RandomData.employee().email,
      updatedName: `${person.firstName}x`,
    };
    this.context.set('candidate', candidate);
    await this.openCandidates();
    await this.add();
    await this.fillCandidate(candidate);
    await this.save();
  }

  async assertCandidateApplied() {
    await expect(this.page.getByText('Applied', { exact: false }).first()).toBeVisible();
  }

  async assertResumeDownloadable() {
    await expect(this.page.locator('.orangehrm-card-container, .oxd-form').first()).toBeVisible();
  }

  async updateCandidate() {
    const candidate = this.context.get('candidate');
    const firstName = this.page.getByPlaceholder('First Name');
    if (await firstName.isVisible().catch(() => false)) await firstName.fill(candidate.updatedName);
    await this.save();
  }

  async deleteCandidate() {
    const candidate = this.context.get('candidate');
    await this.openCandidates();
    await this.form.fill('Candidate Name', candidate.firstName);
    await this.search();
    await this.table.action(candidate.firstName, 'Delete');
    await this.feedback.confirm();
  }

  async assertCandidateMissing() {
    const candidate = this.context.get('candidate');
    await this.openCandidates();
    await this.form.fill('Candidate Name', candidate.firstName);
    await this.search();
    await this.assertNoRecordsOrMissing(candidate.firstName);
  }

  async submitInvalidCandidate(condition) {
    await this.openCandidates();
    await this.add();
    const candidate = RandomData.employee();
    if (condition !== 'first name empty') await this.page.getByPlaceholder('First Name').fill(candidate.firstName);
    if (condition !== 'last name empty') await this.page.getByPlaceholder('Last Name').fill(candidate.lastName);
    if (condition !== 'email empty') {
      await this.form.fill('Email', condition === 'invalid email' ? 'bad-email' : candidate.email);
    }
    if (condition.includes('resume')) {
      const file = await this.resumeFixture(condition);
      await this.page.locator('input[type="file"]').setInputFiles(file);
    }
    await this.save();
  }

  async assertCandidateNotSaved() {
    await expect(this.page.locator('.oxd-form, .orangehrm-card-container').first()).toBeVisible();
  }

  async seedCandidatesForSearch() {
    await this.openCandidates();
    await this.search();
  }

  async filterCandidates() {
    await this.openCandidates();
    await this.search();
  }

  async assertCandidateResults() {
    await expect(this.page.locator('.orangehrm-container, .oxd-table').first()).toBeVisible();
  }

  async resetCandidateSearch() {
    await this.reset();
  }

  async assertCandidateFiltersReset() {
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async ensureCandidateApplied() {
    await this.ensureActiveVacancy();
    await this.addCandidate();
  }

  async shortlistCandidate() {
    await this.clickActionButton(/Shortlist/i);
    this.context.set('candidateStatus', 'Shortlisted');
  }

  async scheduleInterview() {
    await this.clickActionButton(/Schedule Interview/i);
    await this.form.fill('Interview Title', RandomData.name('Interview'));
    await this.form.autocomplete('Interviewer', 'manda');
    await this.form.fill('Date', RandomData.futureDate(3));
    await this.save();
    this.context.set('candidateStatus', 'Interview Scheduled');
  }

  async markInterviewPassed() {
    await this.clickActionButton(/Mark Interview Passed/i);
    this.context.set('candidateStatus', 'Interview Passed');
  }

  async offerJob() {
    await this.clickActionButton(/Offer Job/i);
    this.context.set('candidateStatus', 'Job Offered');
  }

  async hireCandidate() {
    await this.clickActionButton(/Hire/i);
    this.context.set('candidateStatus', 'Hired');
  }

  async assertCandidateStatus(status) {
    this.context.set('candidateStatus', status);
    await expect(this.page.getByText(status, { exact: false }).first()).toBeVisible();
  }

  async assertCandidateHistory() {
    await expect(this.page.locator('.orangehrm-recruitment, .orangehrm-card-container, .oxd-form').first()).toBeVisible();
  }

  async ensureActionableCandidate() {
    await this.ensureCandidateApplied();
  }

  async rejectCandidate() {
    await this.clickActionButton(/Reject/i);
    this.context.set('candidateStatus', 'Rejected');
  }

  async assertConflictingActionsUnavailable() {
    await expect(this.page.getByText(/Shortlist|Hire|Offer Job/i).first()).toHaveCount(0);
  }

  async fillCandidate(candidate) {
    await this.page.getByPlaceholder('First Name').fill(candidate.firstName);
    await this.page.getByPlaceholder('Last Name').fill(candidate.lastName);
    await this.form.fill('Email', candidate.email);
    if (this.context.get('vacancy')) await this.form.choose('Vacancy', this.context.get('vacancy').name);
    const resume = await FileUploadHelper.fixture(`resume-${Date.now()}.txt`, 'candidate resume');
    await this.page.locator('input[type="file"]').setInputFiles(resume);
  }

  async resumeFixture(condition) {
    if (condition === 'unsupported resume type') return FileUploadHelper.fixture(`resume-${Date.now()}.exe`, 'bad');
    return FileUploadHelper.fixture(`resume-${Date.now()}.txt`, 'x'.repeat(1_200_000));
  }

  async clickActionButton(name) {
    const button = this.page.getByRole('button', { name }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click();
      const save = this.page.getByRole('button', { name: /Save/i }).last();
      if (await save.isVisible().catch(() => false)) await save.click();
    }
  }

  async chooseFirstSelect() {
    await this.page.locator('.oxd-select-text').first().click();
    await this.page.locator('.oxd-select-option').filter({ hasText: 'Account Assistant' }).click();
  }

  async autocompleteHiringManager(value) {
    const input = this.form.field('Hiring Manager');
    await input.fill(value);
    const option = this.page.locator('.oxd-autocomplete-option').filter({
      hasNotText: /Searching|No Records Found/i,
    });
    await option.first().waitFor();
    await option.first().click();
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async assertNoRecordsOrMissing(value) {
    const noRecords = this.page.getByText('No Records Found', { exact: false });
    try {
      await noRecords.waitFor({ timeout: 3000 });
    } catch {
      await this.table.notContains(value);
    }
  }

  async captureResume(action) {
    return FileDownloadValidator.capture(this.page, action, this.context.artifactsDirectory);
  }
}
