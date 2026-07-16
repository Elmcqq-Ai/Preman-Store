import logger from '../utils/logger.js';
import config from '../config/index.js';

/**
 * Ready event — fired once when the bot successfully connects to Discord.
 * Registers slash commands and logs startup info.
 *
 * @param {import('discord.js').Client} client
 */
export const name = 'ready';
export const once = true;

export async function execute(client) {
  logger.info(`Logged in as ${client.user.tag}`, { id: client.user.id });
  logger.info(`Serving ${client.guilds.cache.size} guild(s)`);

  try {
    await client.registerSlashCommands();
  } catch (err) {
    logger.error('Failed to register slash commands', { error: err.message });
  }

  // Log key configuration for quick verification (non-sensitive).
  logger.info('Store branding loaded', {
    store: config.STORE_NAME,
    staffRoles: config.STAFF_ROLE_IDS.length,
  });
}
