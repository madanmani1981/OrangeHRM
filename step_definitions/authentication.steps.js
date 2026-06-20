import { Given, Then, When } from '@cucumber/cucumber';

Given('the OrangeHRM login page is open', async function () {
  await this.app.auth.openLogin();
});

When('the user signs in with valid credentials', async function () {
  await this.app.auth.loginAs('admin');
});

When(
  'the user signs in with username {string} and password {string}',
  async function (username, password) {
    await this.app.auth.login(username, password);
  },
);

Then('the Dashboard should be displayed', async function () {
  await this.app.auth.assertDashboard();
});

When('the user signs out', async function () {
  await this.app.navigation.signOut();
});

Then('the login page should be displayed', async function () {
  await this.app.auth.assertLoginPage();
});

Then('a protected page should redirect to login', async function () {
  await this.app.auth.assertProtectedRedirect();
});

Then('the message {string} should be displayed', async function (message) {
  await this.app.auth.assertMessage(message);
});

Then('the user should remain on the login page', async function () {
  await this.app.auth.assertLoginPage();
});

When('the user opens Forgot your password', async function () {
  await this.app.auth.forgotPassword();
});

When('submits the request without a username', async function () {
  await this.app.auth.submitPasswordReset();
});

When('the user cancels the request', async function () {
  await this.app.auth.cancelReset();
});

Given('the user has signed in and signed out', async function () {
  await this.app.auth.loginAndLogout();
});

When('the user navigates back in browser history', async function () {
  await this.app.auth.goBack();
});

Then('protected content should not be displayed', async function () {
  await this.app.auth.assertLoginPage();
});
