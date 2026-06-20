import { config } from '../config/config-loader.js';

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function retry(operation, options = {}) {
  const attempts = options.attempts ?? config.execution.retries + 1;
  const initialDelay = options.delay ?? config.execution.retryDelay;
  const backoff = options.backoff ?? 2;
  const shouldRetry = options.shouldRetry ?? (() => true);

  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !shouldRetry(error, attempt)) throw error;
      await delay(initialDelay * backoff ** (attempt - 1));
    }
  }
  throw lastError;
}
