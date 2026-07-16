import logger from '../utils/logger.js';
import { replyError } from '../utils/replyError.js';
import { withErrorHandler } from '../middleware/errorHandler.js';

/**
 * Central interaction router.
 * Dispatches incoming interactions to the correct handler:
 *   - ChatInputCommand → client.commands
 *   - ButtonComponent   → client.buttons
 *   - AnySelectMenu     → client.selectMenus
 *   - ModalSubmit       → client.modals
 *
 * All handlers are wrapped so unexpected errors are caught and reported
 * without crashing the process.
 *
 * @param {import('discord.js').Interaction} interaction
 * @param {import('discord.js').Client} client
 */
export const name = 'interactionCreate';
export const once = false;

export async function execute(interaction, client) {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      logger.info('Command invoked', { command: interaction.commandName, user: interaction.user.id });
      return withErrorHandler(command.execute)(interaction, client);
    }

    if (interaction.isButton()) {
      const handler = client.buttons.get(interaction.customId);
      if (!handler) return;
      return withErrorHandler(handler.execute)(interaction, client);
    }

    if (interaction.isAnySelectMenu()) {
      const handler = client.selectMenus.get(interaction.customId);
      if (!handler) return;
      return withErrorHandler(handler.execute)(interaction, client);
    }

    if (interaction.isModalSubmit()) {
      // Modals may embed a suffix after ':' (e.g. customId:payload). Match by prefix.
      const prefix = interaction.customId.split(':')[0];
      const handler = client.modals.get(interaction.customId) || client.modals.get(prefix);
      if (!handler) return;
      return withErrorHandler(handler.execute)(interaction, client);
    }
  } catch (err) {
    logger.error('Interaction router error', { error: err.message, stack: err.stack });
    if (interaction.isRepliable()) {
      await replyError(interaction, 'An unexpected error occurred.');
    }
  }
}
