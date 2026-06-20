import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/config-loader.js';
import { ensureDirectory } from '../utils/file-utils.js';

export async function writeAllureEnvironment() {
  ensureDirectory(config.paths.allureResults);
  const properties = [
    `Environment=${config.environment}`,
    `BaseURL=${config.baseUrl}`,
    `Browser=${config.browser.name}`,
    `Headless=${config.browser.headless}`,
    `Workers=${config.execution.workers}`,
    `Node=${process.version}`,
  ].join('\n');
  await fs.writeFile(path.join(config.paths.allureResults, 'environment.properties'), properties);
}
