import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../embeds/baseEmbed.js';
import { withErrorHandler } from '../../middleware/errorHandler.js';
import logger from '../../utils/logger.js';

/**
 * /catalog — displays the Preman Store service catalog.
 * This is a reference command showing the standard embed + handler pattern.
 */
export const data = new SlashCommandBuilder()
  .setName('catalog')
  .setDescription('Show the Preman Store service catalog');

/** @param {import('discord.js').ChatInputCommandInteraction} interaction */
export async function execute(interaction) {
  const embed = baseEmbed({
    title: '🛒 Preman Store — Catalog',
    description: 'Digital services for GTA SA-MP. Choose an option with `/order`.',
  }).addFields(
    { name: 'SA-MP Skin', value: 'Custom character skins', inline: true },
    { name: 'Weapon', value: 'Weapon model edits', inline: true },
    { name: 'TXD', value: 'Texture edits', inline: true },
    { name: 'Logo', value: 'Store / crew logos', inline: true },
    { name: 'Thumbnail', value: 'YouTube / social thumbs', inline: true },
    { name: 'Rendering', value: '3D render shots', inline: true },
  );

  await interaction.reply({ embeds: [embed], ephemeral: true });
  logger.info('Catalog displayed', { user: interaction.user.id });
}

// Wrap so errors are handled uniformly.
export default { data, execute: withErrorHandler(execute) };
