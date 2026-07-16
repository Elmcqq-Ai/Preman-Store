import { replyError } from '../utils/replyError.js';
import logger from '../utils/logger.js';

/**
 * Wrap a command/interaction handler with standardized error handling and
 * permission/rate-limit guards so individual handlers stay focused on logic.
 *
 * Usage:
 *   module.exports = withErrorHandler(async (interaction) => { ... });
 *
 * @template {(...args: any[]) => Promise<void>} Fn
 * @param {Fn} fn
 * @param {Object} [opts]
 * @param {boolean} [opts.rateLimit=false] - apply per-user rate limiting
 * @returns {Fn}
 */
export function withErrorHandler(fn, { rateLimit = false } = {}) {
  return async (...args) => {
    const interaction = args[0];
    try {
      if (rateLimit) {
        const userId = interaction?.user?.id || interaction?.member?.id;
        // Lazy import to avoid cycle; rateLimit module has no deps on this one.
        const { rateLimitAllow } = await import('./rateLimit.js');
        if (userId && !rateLimitAllow(userId)) {
          await replyError(interaction, 'Too many requests. Please slow down and try again.');
          return;
        }
      }
      await fn(...args);
    } catch (err) {
      const isPerm = err?.message === 'INSUFFICIENT_PERMISSIONS';
      logger.error('Handler error', {
        command: interaction?.commandName || interaction?.customId,
        user: interaction?.user?.id,
        error: err?.message,
        stack: err?.stack,
      });
      if (interaction && interaction.isRepliable?.()) {
        await replyError(
          interaction,
          isPerm ? 'You do not have permission to use this.' : 'Something went wrong. Please try again later.',
        );
      }
    }
  };
}
