import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fileEnvironment = {};

for (const file of ['.env', '.env.local']) {
  dotenv.config({
    path: path.join(projectRoot, file),
    processEnv: fileEnvironment,
    override: true,
    quiet: true,
  });
}

const booleanValue = (defaultValue) =>
  z.preprocess(
    (value) => value ?? String(defaultValue),
    z.enum(['true', 'false']).transform((value) => value === 'true'),
  );

const environmentSchema = z.object({
  TEST_ENV: z.string().min(1).default('qa'),
  BASE_URL: z.url(),
  ADMIN_USERNAME: z.string().min(1),
  ADMIN_PASSWORD: z.string().min(1),
  ESS_USERNAME: z.string().default(''),
  ESS_PASSWORD: z.string().default(''),
  BROWSER: z.enum(['chromium', 'firefox', 'webkit']).default('chromium'),
  HEADLESS: booleanValue(true),
  WORKERS: z.coerce.number().int().positive().default(1),
  RETRIES: z.coerce.number().int().nonnegative().default(0),
  RETRY_DELAY_MS: z.coerce.number().int().nonnegative().default(500),
  DEFAULT_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  SCENARIO_TIMEOUT_MS: z.coerce.number().int().positive().default(120_000),
  NAVIGATION_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  ACTION_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  EXPECT_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  TRACE_ON_FAILURE: booleanValue(true),
  VIDEO_ON_FAILURE: booleanValue(true),
  SCREENSHOT_ON_FAILURE: booleanValue(true),
  IGNORE_HTTPS_ERRORS: booleanValue(false),
  SLOW_MO_MS: z.coerce.number().int().nonnegative().default(0),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly']).default('info'),
});

const env = environmentSchema.parse({ ...fileEnvironment, ...process.env });
const reportsRoot = path.join(projectRoot, 'reports');

function deepFreeze(value) {
  Object.freeze(value);
  Object.values(value).forEach((item) => {
    if (item && typeof item === 'object' && !Object.isFrozen(item)) deepFreeze(item);
  });
  return value;
}

export const config = deepFreeze({
  projectRoot,
  environment: env.TEST_ENV,
  baseUrl: env.BASE_URL.replace(/\/$/, ''),
  users: {
    admin: { username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD },
    ess: { username: env.ESS_USERNAME, password: env.ESS_PASSWORD },
  },
  browser: {
    name: env.BROWSER,
    headless: env.HEADLESS,
    slowMo: env.SLOW_MO_MS,
    ignoreHTTPSErrors: env.IGNORE_HTTPS_ERRORS,
  },
  execution: {
    workers: env.WORKERS,
    retries: env.RETRIES,
    retryDelay: env.RETRY_DELAY_MS,
  },
  timeouts: {
    scenario: env.SCENARIO_TIMEOUT_MS,
    default: env.DEFAULT_TIMEOUT_MS,
    navigation: env.NAVIGATION_TIMEOUT_MS,
    action: env.ACTION_TIMEOUT_MS,
    expect: env.EXPECT_TIMEOUT_MS,
  },
  artifacts: {
    screenshotOnFailure: env.SCREENSHOT_ON_FAILURE,
    videoOnFailure: env.VIDEO_ON_FAILURE,
    traceOnFailure: env.TRACE_ON_FAILURE,
  },
  logging: {
    level: env.LOG_LEVEL,
  },
  paths: {
    artifacts: path.join(projectRoot, 'artifacts'),
    testData: path.join(projectRoot, 'test-data'),
    reports: reportsRoot,
    allureResults: path.join(reportsRoot, 'allure-results'),
    logs: path.join(projectRoot, 'logs'),
    testResults: path.join(projectRoot, 'test-results'),
  },
});
