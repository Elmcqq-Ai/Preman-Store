import { format } from 'node:util';

/**
 * Send (or edit) a standardized ephemeral error reply.
 * Works whether the interaction is already replied, deferred, or untouched.
 *
 * @param {import('discord.js').Interaction} interaction
 * @param {string} message - human-readable error message
 */
export async function replyError(interaction, message) {
  const payload = { content: `❌ ${message}`, ephemeral: true };
  try {
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(payload);
    } else if (interaction.isRepliable()) {
      await interaction.reply(payload);
    }
  } catch (err) {
    // Last-resort: nothing we can do if even this fails.
    // eslint-disable-next-line no-console
    console.error('replyError failed:', err);
  }
}

/**
 * Safely defer an interaction reply (ephemeral) without throwing if already handled.
 *
 * @param {import('discord.js').Interaction} interaction
 */
export async function deferSafe(interaction) {
  if (!interaction.isRepliable()) return;
  if (interaction.deferred || interaction.replied) return;
  await interaction.deferReply({ ephemeral: true });
}

/**
 * Format a Date into a readable UTC string.
 * @param {Date} date
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-GB', {
    timeZone: 'UTC',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' UTC';
}
