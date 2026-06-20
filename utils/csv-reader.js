import fs from 'node:fs';
import { parse } from 'csv-parse';

export async function readCsv(filePath, options = {}) {
  return new Promise((resolve, reject) => {
    const records = [];
    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, skip_empty_lines: true, trim: true, ...options }))
      .on('data', (record) => records.push(record))
      .on('error', reject)
      .on('end', () => resolve(records));
  });
}
