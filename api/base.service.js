export class BaseService {
  constructor(apiContext) {
    if (!apiContext) throw new Error('A Playwright APIRequestContext is required');
    this.api = apiContext;
  }

  async get(url, options = {}) {
    return this.#send('get', url, options);
  }

  async post(url, options = {}) {
    return this.#send('post', url, options);
  }

  async put(url, options = {}) {
    return this.#send('put', url, options);
  }

  async patch(url, options = {}) {
    return this.#send('patch', url, options);
  }

  async delete(url, options = {}) {
    return this.#send('delete', url, options);
  }

  async #send(method, url, options) {
    const response = await this.api[method](url, options);
    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`${method.toUpperCase()} ${url} failed with ${response.status()}: ${body}`);
    }
    return response;
  }
}
