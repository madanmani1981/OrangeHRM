import { BasePage } from './base.page.js';

export class NavigationPage extends BasePage {
  static routes = {
    Admin: '/web/index.php/admin/viewAdminModule',
    PIM: '/web/index.php/pim/viewPimModule',
    Leave: '/web/index.php/leave/viewLeaveModule',
    Time: '/web/index.php/time/viewTimeModule',
    Recruitment: '/web/index.php/recruitment/viewRecruitmentModule',
    'My Info': '/web/index.php/pim/viewMyDetails',
    Performance: '/web/index.php/performance/viewPerformanceModule',
    Dashboard: '/web/index.php/dashboard/index',
    Directory: '/web/index.php/directory/viewDirectory',
    Maintenance: '/web/index.php/maintenance/viewMaintenanceModule',
    Claim: '/web/index.php/claim/viewClaimModule',
    Buzz: '/web/index.php/buzz/viewBuzz',
  };

  constructor(page, context) {
    super(page, context);
    this.sideNavigation = page.locator('.oxd-sidepanel');
    this.searchInput = this.sideNavigation.getByPlaceholder('Search');
  }

  async openModule(module) {
    const route = NavigationPage.routes[module];
    if (!route) throw new Error(`Module route is not configured: ${module}`);
    await this.openAndWait(route, this.page.locator('.oxd-layout'));
  }

  async searchModule(value) {
    await this.ensureShell();
    await this.searchInput.fill(value);
  }

  async assertModuleAvailable(module) {
    await this.assert.visible(this.sideNavigation.getByRole('link', { name: module, exact: true }));
  }

  async assertNoModule() {
    await this.assert.equal(await this.sideNavigation.locator('li').count(), 0);
  }

  async quickLaunch(name) {
    await this.ensureShell();
    await this.page.getByText(name, { exact: true }).first().click();
  }

  async ensureShell() {
    if (await this.sideNavigation.isVisible().catch(() => false)) return;
    await this.openModule('Dashboard');
  }

  async signOut() {
    await this.userMenu.signOut();
  }
}
