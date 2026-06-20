import { FileDownloadValidator } from './file-download-validator.js';

export class CommonActions {
  constructor(page, artifactsDirectory) {
    this.page = page;
    this.artifactsDirectory = artifactsDirectory;
  }

  async clickButton(name) {
    await this.page.getByRole('button', { name: new RegExp(name, 'i') }).click();
  }

  async download(action) {
    return FileDownloadValidator.capture(this.page, action, this.artifactsDirectory);
  }

  async goBack() {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }
}
