export class FeedbackComponent {
  constructor(page) {
    this.page = page;
  }

  async toast(message) {
    const toast = this.page.locator('.oxd-toast').filter({ hasText: message }).first();
    await toast.waitFor();
    return toast;
  }

  async message(message) {
    await this.page.getByText(message, { exact: false }).first().waitFor();
  }

  async confirm() {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByRole('button', { name: /yes|confirm|delete/i }).click();
  }

  async cancel() {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByRole('button', { name: /no|cancel/i }).click();
  }
}
