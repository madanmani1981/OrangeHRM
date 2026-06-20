import fs from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';
import { config } from '../config/config-loader.js';
import { assertPathWithin } from './file-utils.js';

const parsers = {
  '.json': (content) => JSON.parse(content),
  '.yaml': (content) => yaml.load(content),
  '.yml': (content) => yaml.load(content),
};

export class TestDataLoader {
  constructor(rootDirectory = config.paths.testData) {
    this.rootDirectory = path.resolve(rootDirectory);
    this.cache = new Map();
  }

  async load(relativePath, schema) {
    const filePath = assertPathWithin(
      this.rootDirectory,
      path.resolve(this.rootDirectory, relativePath),
    );
    const extension = path.extname(filePath).toLowerCase();
    const parse = parsers[extension];
    if (!parse) throw new Error(`Unsupported test data format: ${extension}`);

    if (!this.cache.has(filePath)) {
      const content = await fs.readFile(filePath, 'utf8');
      this.cache.set(filePath, parse(content));
    }

    const data = structuredClone(this.cache.get(filePath));
    return schema ? schema.parse(data) : data;
  }

  clear() {
    this.cache.clear();
  }
}

export const testData = new TestDataLoader();
