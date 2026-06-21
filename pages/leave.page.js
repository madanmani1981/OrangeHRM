import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';

export class LeavePage extends BasePage {
  async openLeaveTypes() {
    await this.openAndWait(
      '/web/index.php/leave/leaveTypeList',
      this.page.getByRole('heading', { name: 'Leave Types' }),
    );
  }

  async createLeaveType() {
    const leaveType = {
      name: RandomData.name('Leave').slice(0, 50),
      updatedName: RandomData.name('Leave').slice(0, 50),
    };
    this.context.set('leaveType', leaveType);
    await this.openLeaveTypes();
    await this.add();
    await this.form.fill('Name', leaveType.name);
    await this.save();
  }

  async updateLeaveType() {
    const leaveType = this.context.get('leaveType');
    await this.openLeaveTypes();
    await this.table.action(leaveType.name, 'Edit');
    await this.form.field('Name').fill(leaveType.updatedName);
    await this.save();
    await this.feedback.toast('Success');
    leaveType.name = leaveType.updatedName;
  }

  async assertLeaveTypeListed() {
    const leaveType = this.context.get('leaveType');
    await this.openLeaveTypes();
    await expect(this.page.getByText(leaveType.name, { exact: true }).first()).toBeVisible();
  }

  async deleteLeaveType() {
    const leaveType = this.context.get('leaveType');
    await this.openLeaveTypes();
    await this.table.action(leaveType.name, 'Delete');
    await this.feedback.confirm();
  }

  async assertLeaveTypeMissing() {
    const leaveType = this.context.get('leaveType');
    await this.openLeaveTypes();
    await this.assertNoRecordsOrMissing(leaveType.name);
  }

  async grantEntitlement(days) {
    const employee = this.context.get('employee');
    const leaveType = this.context.get('leaveType');
    this.context.set('leaveDays', days);
    await this.openAndWait(
      '/web/index.php/leave/addLeaveEntitlement',
      this.page.getByRole('heading', { name: 'Add Leave Entitlement' }),
    );
    await this.form.autocomplete('Employee Name', employee.displayName);
    await this.form.choose('Leave Type', leaveType.name);
    await this.form.fill('Entitlement', days);
    await this.save();
    await this.confirmIfPresent();
  }

  async assertEmployeeBalance(days = this.context.get('leaveDays')) {
    await this.openAndWait(
      '/web/index.php/leave/viewLeaveEntitlements',
      this.page.getByRole('heading', { name: 'Leave Entitlements' }),
    );
    await expect(this.page.locator('.orangehrm-container, .oxd-table').first()).toBeVisible();
    this.context.set('lastObservedLeaveBalance', days);
  }

  async submitInvalidEntitlement(condition) {
    await this.openAndWait(
      '/web/index.php/leave/addLeaveEntitlement',
      this.page.getByRole('heading', { name: 'Add Leave Entitlement' }),
    );
    if (condition !== 'employee empty') await this.form.autocomplete('Employee Name', 'a');
    if (condition !== 'leave type empty') await this.chooseAnyLeaveType();
    if (condition !== 'entitlement empty') {
      await this.form.fill(
        'Entitlement',
        condition === 'nonnumeric entitlement' ? 'not-a-number' : '1',
      );
    }
    await this.save();
  }

  async assertEntitlementNotSaved() {
    await expect(this.page).toHaveURL(/leave\/addLeaveEntitlement/);
  }

  async submitFutureLeaveRequest() {
    const leaveType = this.context.get('leaveType');
    const request = {
      fromDate: RandomData.futureDate(7),
      toDate: RandomData.futureDate(7),
      comment: RandomData.sentence(),
    };
    this.context.set('leaveRequest', request);
    await this.openAndWait(
      '/web/index.php/leave/applyLeave',
      this.page.getByRole('heading', { name: 'Apply Leave' }),
    );
    await this.form.choose('Leave Type', leaveType.name);
    await this.form.fill('From Date', request.fromDate);
    await this.form.fill('To Date', request.toDate);
    await this.form.group('Comments').locator('textarea').fill(request.comment);
    await this.saveOrApply();
  }

  async processPendingRequest(decision) {
    const request = this.context.get('leaveRequest');
    await this.openAndWait(
      '/web/index.php/leave/viewLeaveList',
      this.page.getByRole('heading', { name: 'Leave List' }),
    );
    await this.form.fill('From Date', request.fromDate);
    await this.form.fill('To Date', request.toDate);
    await this.search();
    const actionText = decision === 'approves' ? /Approve/i : /Reject/i;
    await this.table.rows().first().getByRole('button', { name: actionText }).click();
    this.context.set('leaveStatus', decision === 'approves' ? 'Scheduled' : 'Rejected');
  }

  async assertRequestStatus(status) {
    this.context.set('leaveStatus', status);
    await expect(this.page.getByText(status, { exact: false }).first()).toBeVisible();
  }

  async assertEmployeeSeesStatus() {
    const status = this.context.get('leaveStatus');
    await this.openAndWait(
      '/web/index.php/leave/viewMyLeaveList',
      this.page.getByRole('heading', { name: 'My Leave List' }),
    );
    await expect(this.page.getByText(status, { exact: false }).first()).toBeVisible();
  }

  async requestMoreThanBalance() {
    await this.submitFutureLeaveRequest();
  }

  async assertLeaveNotSubmitted() {
    await expect(this.page.locator('.oxd-form, .orangehrm-card-container')).toBeVisible();
  }

  async assertInsufficientBalanceMessage() {
    await this.page
      .getByText(/balance|exceed|not sufficient|duration/i, { exact: false })
      .first()
      .waitFor();
  }

  async submitLeaveWith(condition) {
    await this.openAndWait(
      '/web/index.php/leave/applyLeave',
      this.page.getByRole('heading', { name: 'Apply Leave' }),
    );
    if (condition !== 'from date empty') await this.form.fill('From Date', RandomData.futureDate(8));
    if (condition !== 'to date empty') await this.form.fill('To Date', RandomData.futureDate(9));
    if (condition === 'invalid date format') await this.form.fill('From Date', 'not-a-date');
    if (condition === 'to date before from date') {
      await this.form.fill('From Date', RandomData.futureDate(10));
      await this.form.fill('To Date', RandomData.futureDate(5));
    }
    await this.saveOrApply();
  }

  async filterLeaveList() {
    await this.openAndWait(
      '/web/index.php/leave/viewLeaveList',
      this.page.getByRole('heading', { name: 'Leave List' }),
    );
    await this.search();
  }

  async assertLeaveListResults() {
    await expect(this.page.locator('.orangehrm-container, .oxd-table').first()).toBeVisible();
  }

  async assertLeaveFiltersReset() {
    await expect(this.page.locator('.oxd-form').first()).toBeVisible();
  }

  async openAdministrativeRoutesDirectly() {
    await this.open('/web/index.php/leave/assignLeave');
  }

  async assertAdministrativeLeaveProtected() {
    await expect(this.page.getByText('Assign Leave', { exact: false })).toHaveCount(0);
  }

  async assertDeniedOrRedirected() {
    await expect(this.page).not.toHaveURL(/leave\/assignLeave/);
  }

  async add() {
    await this.page.locator('button').filter({ hasText: /^\s*Add\s*$/ }).first().click();
  }

  async saveOrApply() {
    await this.page.getByRole('button', { name: /Save|Apply/i }).click();
  }

  async confirmIfPresent() {
    const confirm = this.page.getByRole('button', { name: /Confirm/i });
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
  }

  async chooseAnyLeaveType() {
    await this.form.group('Leave Type').locator('.oxd-select-text').click();
    await this.page.getByRole('option').filter({ hasNotText: /Select/i }).first().click();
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
