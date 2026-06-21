export class FormComponent {
  constructor(page) {
    this.page = page;
  }

  field(label) {
    return this.group(label).locator('input').first();
  }

  group(label) {
    return this.page.locator('.oxd-input-group').filter({ hasText: label }).first();
  }

  async fill(label, value) {
    await this.field(label).fill(String(value));
  }

  async choose(label, option) {
    const group = this.group(label);
    await group.locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  async autocomplete(label, value) {
    const input = this.field(label);
    await input.fill(value);
    const options = this.page.getByRole('option');
    await options.first().waitFor();
    const usableOptions = options.filter({ hasNotText: /Searching|No Records Found/i });
    await usableOptions.first().waitFor();
    const exact = usableOptions.filter({ hasText: value }).first();
    await ((await exact.count()) ? exact : usableOptions.first()).click();
  }

  async validation(label, message) {
    await this.group(label).getByText(message, { exact: false }).first().waitFor();
  }
}
