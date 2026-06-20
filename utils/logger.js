import path from 'node:path';
import winston from 'winston';
import { config } from '../config/config-loader.js';
import { ensureDirectory, safeFileName } from './file-utils.js';

ensureDirectory(config.paths.logs);

const structuredFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

export const logger = winston.createLogger({
  level: config.logging.level,
  defaultMeta: { environment: config.environment },
  format: structuredFormat,
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.printf(
          ({ timestamp, level, message, scenario }) =>
            `${timestamp} ${level}${scenario ? ` [${scenario}]` : ''}: ${message}`,
        ),
      ),
    }),
    new winston.transports.File({
      filename: path.join(config.paths.logs, 'automation.log'),
      format: structuredFormat,
    }),
  ],
});

export function createScenarioLogger(scenarioName) {
  return logger.child({ scenario: safeFileName(scenarioName) });
}
