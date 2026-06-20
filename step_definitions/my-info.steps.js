import { Then, When } from '@cucumber/cucumber';

When('My Info is open', async function () {
  await this.app.myInfo.openMyInfo();
});

When('the employee updates valid personal details', async function () {
  await this.app.myInfo.updatePersonalDetails();
});

When('updates valid contact details', async function () {
  await this.app.myInfo.updateContactDetails();
});

Then('success toasts should confirm both updates', async function () {
  await this.app.common.assertSuccessToast();
});

Then('the changed profile information should persist', async function () {
  await this.app.myInfo.assertProfilePersisted();
});

When('the employee enters {string} in personal details', async function (condition) {
  await this.app.myInfo.enterInvalidPersonalDetails(condition);
});

Then('the profile should not be saved', async function () {
  await this.app.myInfo.assertProfileNotSaved();
});

When('the employee creates a valid record in {string}', async function (section) {
  await this.app.myInfo.createRelatedRecord(section);
});

When('the employee updates the record', async function () {
  await this.app.myInfo.updateRelatedRecord();
});

When('the employee confirms deletion of the record', async function () {
  await this.app.myInfo.deleteRelatedRecord();
});

When('the employee uploads {string} to a profile section', async function (file) {
  await this.app.myInfo.uploadAttachment(file);
});

Then('the attachment outcome should be {string}', async function (outcome) {
  await this.app.myInfo.assertAttachmentOutcome(outcome);
});

When('the employee opens Job and Salary information', async function () {
  await this.app.myInfo.openJobAndSalary();
});

Then('protected employment fields should not be editable', async function () {
  await this.app.myInfo.assertEmploymentFieldsReadOnly();
});
