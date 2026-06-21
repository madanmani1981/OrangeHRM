import { Given, Then, When } from '@cucumber/cucumber';

Given('an authenticated user has opened Buzz', async function () {
  await this.app.auth.ensureAdministrator();
  await this.app.buzz.openBuzz();
});

When('the user publishes a unique text post', async function () {
  await this.app.buzz.publishPost();
});

Then('the post should appear in Most Recent Posts', async function () {
  await this.app.buzz.assertPostVisible();
});

When('the user edits the post', async function () {
  await this.app.buzz.editPost();
});

Then('the changed post should be displayed', async function () {
  await this.app.buzz.assertPostVisible();
});

When('the user confirms deletion of the post', async function () {
  await this.app.buzz.deletePost();
});

Then('the post should no longer be displayed', async function () {
  await this.app.buzz.assertPostMissing();
});

When('the user attempts to publish an empty post', async function () {
  await this.app.buzz.publishEmpty();
});

Then('a new post should not be created', async function () {
  await this.app.buzz.assertNoNewPost();
});

When('the user shares {string} with a caption', async function (file) {
  await this.app.buzz.sharePhoto(file);
});

Then('the photo-post outcome should be {string}', async function (outcome) {
  await this.app.buzz.assertPhotoOutcome(outcome);
});

When('the user shares {string} as a video post', async function (link) {
  await this.app.buzz.shareVideo(link);
});

Then('the video-post outcome should be {string}', async function (outcome) {
  await this.app.buzz.assertVideoOutcome(outcome);
});

Given("another user's post exists", async function () {
  await this.app.buzz.seedOtherPost();
});

When("the user likes and comments on the post", async function () {
  await this.app.buzz.interactWithPost();
});

Then('the like and comment should be displayed', async function () {
  await this.app.buzz.assertInteractionDisplayed();
});

When('the user removes the like and deletes the comment', async function () {
  await this.app.buzz.removeInteraction();
});

Then('both interactions should be removed', async function () {
  await this.app.buzz.assertInteractionsRemoved();
});

Given('posts with different dates and interactions exist', async function () {
  await this.app.buzz.seedPosts();
});

When('the user selects {string}', async function (filter) {
  await this.app.buzz.selectFilter(filter);
});

Then('posts should be ordered by {string}', async function (filter) {
  await this.app.buzz.assertOrdered(filter);
});

Then('edit and delete actions should not be available for that post', async function () {
  await this.app.buzz.assertNoEditDeleteForOtherPost();
});
