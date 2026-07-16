import winston from 'winston';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logDir = path.resolve(__dirname, '../../logs');

/**
 * Centralized Winston logger.
 *
 * - Console transport for human-readable dev output (colorized).
 * - File transports for persistent, structured logs:
 *     - logs/combined.log  → everything
 *     - logs/error.log     → errors only
 *
 * Every important action (ticket created, payment verified, errors, …) should
 * go through this logger so the bot has a full audit trail.
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
      return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
    }),
  ),
  defaultMeta: { service: 'preman-store-bot' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
          return `[${timestamp}] ${level}: ${message}${metaStr}`;
        }),
      ),
    }),
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(logDir, 'combined.log') }),
  ],
});

// Silence noisy Prisma query logs in non-debug mode.
if (config && process.env.NODE_ENV !== 'development') {
  logger.silent = false;
}

export default logger;
