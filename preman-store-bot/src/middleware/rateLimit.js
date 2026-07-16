import config from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * Simple in-memory sliding-window rate limiter.
 *
 * NOTE: This is a per-process limiter suitable for a single bot instance.
 * For multi-instance/sharded deployments, replace the store with Redis.
 *
 * @type {Map<string, number[]>} key -> array of timestamps (ms)
 */
const hits = new Map();

/**
 * Check and record a rate-limit hit for a key (usually userId).
 * Returns true if the request is allowed, false if rate-limited.
 *
 * @param {string} key
 * @returns {boolean}
 */
export function rateLimitAllow(key) {
  if (!config.RATE_LIMIT_MAX || config.RATE_LIMIT_MAX <= 0) return true;

  const now = Date.now();
  const window = config.RATE_LIMIT_WINDOW_MS;
  const recent = (hits.get(key) || []).filter((t) => now - t < window);

  if (recent.length >= config.RATE_LIMIT_MAX) {
    hits.set(key, recent);
    logger.debug('Rate limit hit', { key, count: recent.length });
    return false;
  }

  recent.push(now);
  hits.set(key, recent);
  return true;
}

/** Clear a key's history (e.g. on successful heavy action, optional). */
export function rateLimitReset(key) {
  hits.delete(key);
}
