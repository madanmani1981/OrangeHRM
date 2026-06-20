export class UserMenuComponent {
  constructor(page) {
    this.page = page;
    this.trigger = page.locator('.oxd-userdropdown-tab');
    this.logout = page.getByRole('menuitem', { name: 'Logout' });
  }

  async signOut() {
    await this.trigger.click();
    await this.logout.click({ noWaitAfter: true });
    await this.page.waitForURL(/\/auth\/login/);
  }
}
