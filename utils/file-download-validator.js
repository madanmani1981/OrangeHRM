import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureDirectory } from './file-utils.js';

export class FileDownloadValidator {
  static async capture(page, action, directory) {
    const downloadPromise = page.waitForEvent('download');
    await action();
    const download = await downloadPromise;
    const target = path.join(ensureDirectory(directory), download.suggestedFilename());
    await download.saveAs(target);
    const stat = await fs.stat(target);
    if (stat.size === 0) throw new Error(`Downloaded file is empty: ${target}`);
    return target;
  }
}
