import { EmbedBuilder } from 'discord.js';
import config from '../config/index.js';

/**
 * Build a consistent base embed used across the entire bot.
 * Centralizes branding (color, footer, logo, timestamp) so every embed
 * looks professional and on-brand without repeating setup code.
 *
 * @param {Object} [options]
 * @param {string} [options.title]
 * @param {string} [options.description]
 * @param {string} [options.color] - hex color override (defaults to primary brand color)
 * @returns {EmbedBuilder}
 */
export function baseEmbed({ title, description, color } = {}) {
  const embed = new EmbedBuilder()
    .setColor(color || config.STORE_COLOR_PRIMARY)
    .setTimestamp();

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (config.STORE_FOOTER) embed.setFooter({ text: config.STORE_FOOTER });
  if (config.STORE_LOGO_URL) embed.setThumbnail(config.STORE_LOGO_URL);

  return embed;
}

/**
 * Convenience builders for common embed tones.
 */
export const successEmbed = (title, description) =>
  baseEmbed({ title, description, color: config.STORE_COLOR_SUCCESS });

export const errorEmbed = (title, description) =>
  baseEmbed({ title, description, color: config.STORE_COLOR_ERROR });

export const infoEmbed = (title, description) =>
  baseEmbed({ title, description, color: config.STORE_COLOR_INFO });
