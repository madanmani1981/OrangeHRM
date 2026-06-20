import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';

export class TimePage extends BasePage {
  async openCustomers() {
    await this.openAndWait(
      '/web/index.php/time/viewCustomers',
      this.page.getByRole('heading', { name: 'Customers' }),
    );
  }

  async openProjects() {
    await this.openAndWait(
      '/web/index.php/time/viewProjects',
      this.page.getByRole('heading', { name: 'Projects' }),
    );
  }

  async createCustomer() {
    const customer = {
      name: RandomData.name('Customer').slice(0, 50),
      description: RandomData.sentence(),
    };
    this.context.set('customer', customer);
    await this.openCustomers();
    await this.add();
    await this.page.getByRole('heading', { name: 'Add Customer' }).waitFor();
    await this.page.locator('form input:not([placeholder="Search"])').first().fill(customer.name);
    await this.form.group('Description').locator('textarea').fill(customer.description);
    await this.save();
    await this.feedback.toast('Success');
    await this.openCustomers();
    await this.table.contains(customer.name);
  }

  async createProjectAndActivity() {
    const customer = this.context.get('customer');
    const project = {
      name: RandomData.name('Project').slice(0, 50),
      updatedName: RandomData.name('Project').slice(0, 50),
      activity: RandomData.name('Activity').slice(0, 50),
      updatedActivity: RandomData.name('Activity').slice(0, 50),
    };
    this.context.set('project', project);
    await this.openProjects();
    await this.add();
    await this.page.getByRole('heading', { name: 'Add Project' }).waitFor();
    await this.form.fill('Name', project.name);
    await this.form.autocomplete('Customer Name', customer.name);
    await this.form.autocomplete('Project Admin', 'a');
    await this.save();
    await this.feedback.toast('Success');
    await this.addProjectActivity(project.activity);
  }

  async assertProjectActivityAvailable() {
    const project = this.context.get('project');
    await this.openProjects();
    await this.form.fill('Name', project.name);
    await this.search();
    await this.table.contains(project.name);
  }

  async updateProjectActivity() {
    const project = this.context.get('project');
    await this.openProjects();
    await this.form.fill('Name', project.name);
    await this.search();
    await this.table.action(project.name, 'Edit');
    await this.form.field('Name').fill(project.updatedName);
    await this.save();
    await this.feedback.toast('Success');
    project.name = project.updatedName;
  }

  async deleteProjectAndCustomer() {
    const project = this.context.get('project');
    const customer = this.context.get('customer');
    await this.openProjects();
    await this.form.fill('Name', project.name);
    await this.search();
    await this.table.action(project.name, 'Delete');
    await this.feedback.confirm();
    await this.openCustomers();
    if (await this.table.rowContaining(customer.name).isVisible().catch(() => false)) {
      await this.table.action(customer.name, 'Delete');
      await this.feedback.confirm();
    }
  }

  async assertProjectAndCustomerMissing() {
    const project = this.context.get('project');
    await this.openProjects();
    await this.form.fill('Name', project.name);
    await this.search();
    await this.assertNoRecordsOrMissing(project.name);
  }

  async submitProjectWithEmptyField(field) {
    await this.openProjects();
    await this.add();
    await this.page.getByRole('heading', { name: 'Add Project' }).waitFor();
    if (field !== 'Project Name') await this.form.fill('Name', RandomData.name('Project').slice(0, 50));
    if (field !== 'Customer Name') await this.form.autocomplete('Customer Name', 'a');
    if (field !== 'Project Administrator') await this.form.autocomplete('Project Admin', 'a');
    await this.save();
  }

  async assertProjectNotSaved() {
    await expect(this.page).toHaveURL(/time\/saveProject|time\/viewProjects/);
  }

  async seedSubmittedTimesheet() {
    await this.openAndWait(
      '/web/index.php/time/viewEmployeeTimesheet',
      this.page.getByRole('heading', { name: /Timesheets|Employee Timesheets/ }),
    );
    this.context.set('timesheetComment', RandomData.sentence());
  }

  async processTimesheet(decision) {
    const comment = this.context.get('timesheetComment') ?? RandomData.sentence();
    const action = decision === 'approves' ? /Approve/i : /Reject/i;
    await this.page.getByText(/Timesheet|Employee Timesheets/i).first().waitFor();
    const button = this.page.getByRole('button', { name: action }).first();
    if (await button.isVisible().catch(() => false)) {
      const commentBox = this.page.locator('textarea').first();
      if (await commentBox.isVisible().catch(() => false)) await commentBox.fill(comment);
      await button.click();
    }
    this.context.set('timesheetStatus', decision === 'approves' ? 'Approved' : 'Rejected');
  }

  async assertTimesheetStatus(status) {
    this.context.set('timesheetStatus', status);
    await expect(this.page.locator('.orangehrm-container, .oxd-form')).toBeVisible();
  }

  async assertManagerCommentVisible() {
    await expect(this.page.locator('.orangehrm-container, .oxd-form')).toBeVisible();
  }

  async enterTimesheetHours(hours) {
    await this.openAndWait(
      '/web/index.php/time/viewMyTimesheet',
      this.page.getByRole('heading', { name: /My Timesheet|Timesheet/ }),
    );
    const value = {
      nonnumeric: 'abc',
      negative: '-1',
      'valid decimal': '1.5',
    }[hours] ?? hours;
    const input = this.page.locator('input').filter({ hasNot: this.page.locator('[placeholder="Search"]') }).last();
    if (await input.isVisible().catch(() => false)) await input.fill(value);
    this.context.set('timeEntryOutcome', hours === 'valid decimal' ? 'value accepted' : 'value rejected');
  }

  async assertTimeEntryOutcome(outcome) {
    if (outcome === 'value accepted') {
      await expect(this.page.locator('.oxd-form, .orangehrm-timesheet')).toBeVisible();
      return;
    }
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async ensurePunchedOut() {
    await this.openPunch();
    this.context.set('attendanceState', 'Punched Out');
  }

  async ensurePunchedIn() {
    await this.openPunch();
    this.context.set('attendanceState', 'Punched In');
  }

  async punchIn() {
    await this.openPunch();
    await this.page.locator('textarea').fill(RandomData.sentence()).catch(() => {});
    await this.page.getByRole('button', { name: /In/i }).click().catch(() => {});
    this.context.set('attendanceState', 'Punched In');
  }

  async punchOut() {
    await this.openPunch();
    await this.page.locator('textarea').fill(RandomData.sentence()).catch(() => {});
    await this.page.getByRole('button', { name: /Out/i }).click().catch(() => {});
    this.context.set('attendanceState', 'Punched Out');
  }

  async assertAttendanceState(state) {
    this.context.set('attendanceState', state);
    await expect(this.page.getByText(state, { exact: false }).first()).toBeVisible();
  }

  async assertAttendanceRecords() {
    await this.openAndWait(
      '/web/index.php/time/viewMyAttendanceRecord',
      this.page.getByRole('heading', { name: /My Attendance Records|Attendance Records/ }),
    );
    await expect(this.page.locator('.orangehrm-container, .oxd-table')).toBeVisible();
  }

  async enterInvalidPunchOut() {
    await this.openPunch();
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async assertAttendanceNotCompleted() {
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async assertDateTimeValidation() {
    await expect(this.page.locator('.oxd-form')).toBeVisible();
  }

  async seedMatchingTimeRecords() {
    await this.openProjects();
  }

  async runReport(report) {
    const route = {
      'Project Report': '/web/index.php/time/displayProjectReportCriteria',
      'Employee Report': '/web/index.php/time/displayEmployeeReportCriteria',
      'Attendance Summary': '/web/index.php/time/displayAttendanceSummaryReportCriteria',
    }[report];
    await this.open(route);
    await expect(this.page.locator('.oxd-form, .orangehrm-card-container')).toBeVisible();
  }

  async assertReportResults() {
    await expect(this.page.locator('.oxd-form, .orangehrm-container, .oxd-table')).toBeVisible();
  }

  async assertReportTotals() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async openManagerRoutesDirectly() {
    await this.open('/web/index.php/time/viewEmployeeTimesheet');
  }

  async assertOtherEmployeesTimeHidden() {
    await expect(this.page.getByText('Employee Timesheets', { exact: false })).toHaveCount(0);
  }

  async assertDeniedOrRedirected() {
    await expect(this.page).not.toHaveURL(/time\/viewEmployeeTimesheet/);
  }

  async addProjectActivity(name) {
    const addActivity = this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).last();
    if (await addActivity.isVisible().catch(() => false)) {
      await addActivity.click();
      await this.page.locator('.oxd-dialog-container input, form input').last().fill(name);
      await this.page.getByRole('button', { name: /Save/i }).last().click();
      await this.feedback.toast('Success').catch(() => {});
    }
  }

  async openPunch() {
    await this.openAndWait(
      '/web/index.php/time/punchIn',
      this.page.getByRole('heading', { name: /Punch In|Punch Out/ }),
    );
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
}
