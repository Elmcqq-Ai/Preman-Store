import { StringSelectMenuBuilder, ActionRowBuilder } from 'discord.js';
import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../embeds/baseEmbed.js';
import { TICKET_TYPE_LIST } from '../../constants/index.js';
import { withErrorHandler } from '../../middleware/errorHandler.js';
import logger from '../../utils/logger.js';

export const TICKET_SELECT_ID = 'ticket:select-type';

/**
 * /order — opens the service-type selector that kicks off the ticket flow.
 * Demonstrates the command → select menu → modal interaction chain.
 */
export const data = new SlashCommandBuilder()
  .setName('order')
  .setDescription('Start a new order / support ticket');

/** @param {import('discord.js').ChatInputCommandInteraction} interaction */
export async function execute(interaction) {
  const select = new StringSelectMenuBuilder()
    .setCustomId(TICKET_SELECT_ID)
    .setPlaceholder('Choose a service type')
    .addOptions(
      TICKET_TYPE_LIST.map((t) => ({ label: t, value: t, description: `Order: ${t}` })),
    );

  const row = new ActionRowBuilder().addComponents(select);

  const embed = baseEmbed({
    title: '📝 New Order',
    description: 'Select the type of service you need. You will then be asked for details.',
  });

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  logger.info('Order flow started', { user: interaction.user.id });
}

export default { data, execute: withErrorHandler(execute) };
