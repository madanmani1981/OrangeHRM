import { AuthenticationPage } from '../pages/authentication.page.js';
import { AdminPage } from '../pages/admin.page.js';
import { BasePage } from '../pages/base.page.js';
import { LeavePage } from '../pages/leave.page.js';
import { MaintenancePage } from '../pages/maintenance.page.js';
import { NavigationPage } from '../pages/navigation.page.js';
import { PimPage } from '../pages/pim.page.js';
import { RecruitmentPage } from '../pages/recruitment.page.js';
import { TimePage } from '../pages/time.page.js';

export class Application {
  constructor(page, scenarioContext) {
    this.common = new BasePage(page, scenarioContext);
    this.auth = new AuthenticationPage(page, scenarioContext);
    this.admin = new AdminPage(page, scenarioContext);
    this.leave = new LeavePage(page, scenarioContext);
    this.navigation = new NavigationPage(page, scenarioContext);
    this.maintenance = new MaintenancePage(page, scenarioContext);
    this.pim = new PimPage(page, scenarioContext);
    this.recruitment = new RecruitmentPage(page, scenarioContext);
    this.time = new TimePage(page, scenarioContext);
  }
}
