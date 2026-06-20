import { config } from '../config/config-loader.js';
import { BasePage } from './base.page.js';

export class MaintenancePage extends BasePage {
  constructor(page, context) {
    super(page, context);
    this.username = this.form.field('Username');
    this.password = this.form.field('Password');
  }

  async openAccess() {
    await this.openAndWait('/web/index.php/maintenance/viewMaintenanceModule', this.password);
  }

  async confirmAdministrator() {
    await this.assert.hasValue(this.username, config.users.admin.username);
    await this.confirmPassword(config.users.admin.password);
  }

  async confirmPassword(password) {
    if (password) await this.password.fill(password);
    await this.actions.clickButton('Confirm');
  }

  async cancel() {
    await this.actions.clickButton('Cancel');
  }

  async assertOpened() {
    await this.assert.hasUrl(/maintenance/);
    await this.assert.visible(this.page.getByText('Purge Records', { exact: false }).first());
    await this.assert.visible(this.page.getByText('Access Records', { exact: false }).first());
  }

  async assertProtected() {
    await this.assert.hasUrl(/purgeEmployee|maintenance/);
  }
}
