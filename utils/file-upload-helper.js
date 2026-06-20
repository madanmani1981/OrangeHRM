import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/config-loader.js';
import { ensureDirectory } from './file-utils.js';

export class FileUploadHelper {
  static async fixture(name, content = 'automation fixture') {
    const directory = ensureDirectory(path.join(config.projectRoot, 'test-data', 'generated'));
    const filePath = path.join(directory, name);
    await fs.writeFile(filePath, content);
    return filePath;
  }

  static async upload(locator, filePath) {
    await locator.setInputFiles(filePath);
  }
}
