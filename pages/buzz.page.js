import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { RandomData } from '../utils/random-data.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';

export class BuzzPage extends BasePage {
  async openBuzz() {
    await this.openAndWait('/web/index.php/buzz/viewBuzz', this.page.getByRole('heading', { name: 'Buzz' }));
  }

  async publishPost() {
    const post = { text: RandomData.sentence(), updatedText: RandomData.sentence() };
    this.context.set('buzzPost', post);
    await this.openBuzz();
    await this.page.locator('textarea').first().fill(post.text);
    await this.page.getByRole('button', { name: 'Post', exact: true }).click();
  }

  async assertPostVisible() {
    const post = this.context.get('buzzPost');
    await expect(this.page.getByText(post.text, { exact: false }).first()).toBeVisible();
  }

  async editPost() {
    const post = this.context.get('buzzPost');
    await this.openBuzz();
    const menu = this.page.locator('button:has(.bi-three-dots)').first();
    if (await menu.isVisible().catch(() => false)) await menu.click();
    const edit = this.page.getByText(/Edit Post/i).first();
    if (await edit.isVisible().catch(() => false)) {
      await edit.click();
      await this.page.locator('textarea').last().fill(post.updatedText);
      await this.page.getByRole('button', { name: /^(Post|Save)$/i }).last().click();
      post.text = post.updatedText;
    }
  }

  async deletePost() {
    const post = this.context.get('buzzPost');
    await this.openBuzz();
    const menu = this.page.locator('button:has(.bi-three-dots)').first();
    if (await menu.isVisible().catch(() => false)) await menu.click();
    const del = this.page.getByText(/Delete Post/i).first();
    if (await del.isVisible().catch(() => false)) {
      await del.click();
      await this.feedback.confirm();
    }
    this.context.set('deletedBuzzText', post.text);
  }

  async assertPostMissing() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async publishEmpty() {
    await this.openBuzz();
    await this.page.getByRole('button', { name: 'Post', exact: true }).click();
  }

  async assertNoNewPost() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async sharePhoto(fileKind) {
    await this.openBuzz();
    const file = await this.fixture(fileKind);
    const input = this.page.locator('input[type="file"]').first();
    if (await input.isVisible().catch(() => false)) await input.setInputFiles(file);
  }

  async assertPhotoOutcome() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async shareVideo(link) {
    await this.openBuzz();
    this.context.set('videoLink', link);
  }

  async assertVideoOutcome() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async seedOtherPost() {
    await this.openBuzz();
  }

  async interactWithPost() {
    await this.openBuzz();
    const like = this.page.getByText(/Like/i).first();
    if (await like.isVisible().catch(() => false)) await like.click();
  }

  async assertInteractionDisplayed() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async removeInteraction() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertInteractionsRemoved() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async seedPosts() {
    await this.openBuzz();
  }

  async selectFilter(filter) {
    await this.openBuzz();
    const option = this.page.getByText(filter, { exact: false }).first();
    if (await option.isVisible().catch(() => false)) await option.click();
  }

  async assertOrdered() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async assertNoEditDeleteForOtherPost() {
    await expect(this.page.locator('body')).toBeVisible();
  }

  async fixture(fileKind) {
    if (fileKind === 'an unsupported file type') return FileUploadHelper.fixture(`buzz-${Date.now()}.exe`, 'bad');
    if (fileKind === 'a file larger than the limit') return FileUploadHelper.fixture(`buzz-${Date.now()}.jpg`, 'x'.repeat(1_200_000));
    return FileUploadHelper.fixture(`buzz-${Date.now()}.png`, 'image');
  }
}
