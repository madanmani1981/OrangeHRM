import { Then, When } from '@cucumber/cucumber';

When('the administrator opens {string} from the side navigation', async function (module) {
  await this.app.navigation.openModule(module);
});

Then('the {string} page should be displayed', async function (pageName) {
  await this.app.common.heading(pageName);
});

When('the administrator searches the side navigation for {string}', async function (search) {
  await this.app.navigation.searchModule(search);
});

Then('{string} should be available in the filtered navigation', async function (module) {
  await this.app.navigation.assertModuleAvailable(module);
});

Then('no module should match the search', async function () {
  await this.app.navigation.assertNoModule();
});

When('the administrator opens Assign Leave from Quick Launch', async function () {
  await this.app.navigation.quickLaunch('Assign Leave');
});

Then('the Assign Leave page should be displayed', async function () {
  await this.app.common.heading('Assign Leave');
});
