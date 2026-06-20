import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { config } from '../config/config-loader.js';
import { BaseService } from '../api/base.service.js';
import { FormComponent } from '../pages/components/form.component.js';
import { TableComponent } from '../pages/components/table.component.js';
import { ScenarioContext } from '../core/context/scenario-context.js';
import { readCsv } from '../utils/csv-reader.js';
import { readExcel } from '../utils/excel-reader.js';
import { FileDownloadValidator } from '../utils/file-download-validator.js';
import { FileUploadHelper } from '../utils/file-upload-helper.js';
import { readJson } from '../utils/json-reader.js';
import { RandomData } from '../utils/random-data.js';
import { retry } from '../utils/retry.js';

const unitDirectory = path.join(config.paths.testResults, 'unit');

test.before(async () => {
  await fs.mkdir(unitDirectory, { recursive: true });
});

test('configuration is immutable and typed', () => {
  assert.equal(typeof config.browser.headless, 'boolean');
  assert.equal(typeof config.execution.workers, 'number');
  assert.equal(Object.isFrozen(config), true);
});

test('scenario context stores and requires isolated values', () => {
  const context = new ScenarioContext();
  context.set('id', 42);
  assert.equal(context.get('id'), 42);
  assert.throws(() => context.require('missing'), /missing/);
});

test('random data creates unique usable identities', () => {
  const first = RandomData.employee();
  const second = RandomData.employee();
  assert.notEqual(first.username, second.username);
  assert.match(first.email, /@/);
  assert.ok(first.password.length >= 7);
});

test('JSON and CSV readers return structured records', async () => {
  const jsonPath = path.join(unitDirectory, 'data.json');
  const csvPath = path.join(unitDirectory, 'data.csv');
  await fs.writeFile(jsonPath, JSON.stringify({ active: true }));
  await fs.writeFile(csvPath, 'name,status\nAlice,Active\n');
  assert.deepEqual(await readJson(jsonPath), { active: true });
  assert.deepEqual(await readCsv(csvPath), [{ name: 'Alice', status: 'Active' }]);
});

test('Excel reader reports invalid workbooks', async () => {
  const invalidPath = path.join(unitDirectory, 'invalid.xlsx');
  await fs.writeFile(invalidPath, 'not-an-xlsx');
  await assert.rejects(() => readExcel(invalidPath));
});

test('file upload helper creates reusable fixtures', async () => {
  const filePath = await FileUploadHelper.fixture('unit-upload.txt', 'fixture');
  assert.equal(await fs.readFile(filePath, 'utf8'), 'fixture');
});

test('retry returns a later successful attempt and propagates final errors', async () => {
  let attempts = 0;
  const value = await retry(
    () => {
      attempts += 1;
      if (attempts < 2) throw new Error('transient');
      return 'done';
    },
    { attempts: 2, delay: 0 },
  );
  assert.equal(value, 'done');
  await assert.rejects(() => retry(() => Promise.reject(new Error('fatal')), { attempts: 1 }));
});

test('base service returns successful responses and exposes failed requests', async () => {
  const okResponse = { ok: () => true };
  const failedResponse = { ok: () => false, status: () => 400, text: async () => 'bad request' };
  const service = new BaseService({
    get: async () => okResponse,
    post: async () => failedResponse,
  });
  assert.equal(await service.get('/health'), okResponse);
  await assert.rejects(() => service.post('/records'), /400: bad request/);
});

test('form, table, and download components operate through Playwright', async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ acceptDownloads: true });
  try {
    await page.setContent(`
      <div class="oxd-input-group"><label>Name</label><input><span>Required</span></div>
      <div class="oxd-table"><div class="oxd-table-body">
        <div class="oxd-table-row"><span>Alice</span><button><i class="bi-trash"></i></button></div>
      </div></div>
      <a download="report.txt" href="data:text/plain,report">Download</a>
    `);
    const form = new FormComponent(page);
    const table = new TableComponent(page);
    await form.fill('Name', 'OrangeHRM');
    assert.equal(await form.field('Name').inputValue(), 'OrangeHRM');
    await form.validation('Name', 'Required');
    await table.contains('Alice');
    await table.notContains('Bob');
    const download = await FileDownloadValidator.capture(
      page,
      () => page.getByText('Download').click(),
      unitDirectory,
    );
    assert.equal(await fs.readFile(download, 'utf8'), 'report');
  } finally {
    await browser.close();
  }
});
