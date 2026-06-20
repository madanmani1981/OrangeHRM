import { config } from '../config/config-loader.js';
import { BasePage } from './base.page.js';
import { LoginFormComponent } from './components/login-form.component.js';

export class AuthenticationPage extends BasePage {
  constructor(page, context) {
    super(page, context);
    this.loginForm = new LoginFormComponent(page);
  }

  async openLogin() {
    await this.openAndWait('/web/index.php/auth/login', this.loginForm.username);
  }

  async login(username, password) {
    await this.loginForm.signIn(username, password);
  }

  async loginAs(role) {
    const credentials = config.users[role];
    if (!credentials?.username || !credentials?.password) {
      throw new Error(`${role.toUpperCase()} credentials are not configured`);
    }
    await this.openLogin();
    await this.login(credentials.username, credentials.password);
    await this.page.waitForURL(/dashboard/);
  }

  async ensureAdministrator() {
    await this.open('/web/index.php/dashboard/index');
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    if (/\/auth\/login/.test(this.page.url())) {
      await this.login(config.users.admin.username, config.users.admin.password);
      await this.page.waitForURL(/dashboard/);
    }
  }

  async forgotPassword() {
    await this.page.getByText('Forgot your password?', { exact: true }).click();
  }

  async submitPasswordReset() {
    await this.actions.clickButton('Reset Password');
  }

  async cancelReset() {
    await this.page.getByRole('button', { name: /cancel/i }).click();
  }

  async assertLoginPage() {
    await this.assert.hasUrl(/\/auth\/login/);
    await this.assert.visible(this.loginForm.submit);
  }

  async assertDashboard() {
    await this.assert.hasUrl(/\/dashboard\/index/);
    await this.heading('Dashboard');
  }

  async assertProtectedRedirect() {
    await this.open('/web/index.php/admin/viewSystemUsers');
    await this.assertLoginPage();
  }

  async assertMessage(message) {
    await this.feedback.message(message);
  }

  async loginAndLogout() {
    await this.loginAs('admin');
    await this.userMenu.signOut();
  }

  async goBack() {
    await this.actions.goBack();
  }
}
