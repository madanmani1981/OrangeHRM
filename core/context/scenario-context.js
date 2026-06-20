export class ScenarioContext {
  constructor() {
    this.values = new Map();
  }

  set(key, value) {
    this.values.set(key, value);
    return value;
  }

  get(key, fallback) {
    return this.values.has(key) ? this.values.get(key) : fallback;
  }

  require(key) {
    if (!this.values.has(key)) throw new Error(`Scenario context value is missing: ${key}`);
    return this.values.get(key);
  }
}
