import { expect } from '@playwright/test';

export class TableComponent {
  constructor(page) {
    this.page = page;
    this.root = page.locator('.oxd-table').first();
  }

  rows() {
    return this.root.locator('.oxd-table-body .oxd-table-row');
  }

  rowContaining(value) {
    return this.rows().filter({ hasText: value }).first();
  }

  async contains(value) {
    await expect(this.rowContaining(value)).toBeVisible();
  }

  async notContains(value) {
    await expect(this.rowContaining(value)).toHaveCount(0);
  }

  async action(value, title) {
    const row = this.rowContaining(value);
    const iconClass = { Edit: '.bi-pencil-fill', Delete: '.bi-trash' }[title];
    const button = iconClass
      ? row.locator(`button:has(${iconClass})`).first()
      : row.getByRole('button', { name: title, exact: true });
    await button.click();
  }

  async texts() {
    return this.rows().allInnerTexts();
  }
}
