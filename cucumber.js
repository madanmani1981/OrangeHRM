import { config } from './config/config-loader.js';

const common = {
  paths: [process.env.FEATURE_PATH ?? 'features/**/*.feature'],
  import: ['hooks/world.js', 'hooks/hooks.js', 'step_definitions/**/*.js'],
  format:
    process.env.DISABLE_ALLURE === 'true'
      ? ['summary']
      : ['progress-bar', 'allure-cucumberjs/reporter'],
  formatOptions: {
    resultsDir: config.paths.allureResults,
  },
  parallel: config.execution.workers,
  tags: process.env.INCLUDE_WIP === 'true' ? undefined : 'not @wip',
  ...(config.execution.retries > 0
    ? {
        retry: config.execution.retries,
        retryTagFilter: 'not @no-retry',
      }
    : {}),
  publishQuiet: true,
};

export default common;
