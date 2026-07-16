import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from 'discord.js';
import { TICKET_SELECT_ID } from '../../commands/ticket/order.js';
import logger from '../../utils/logger.js';

export const TICKET_MODAL_ID = 'ticket:details-modal';

/**
 * Select-menu handler: user picked a service type → present a details modal.
 * The chosen type is stashed in the modal customId so the modal handler
 * can read it back.
 *
 * @param {import('discord.js').StringSelectMenuInteraction} interaction
 */
export const customId = TICKET_SELECT_ID;

export async function execute(interaction) {
  const selectedType = interaction.values[0];

  const modal = new ModalBuilder()
    .setCustomId(`${TICKET_MODAL_ID}:${selectedType}`)
    .setTitle(`Order — ${selectedType}`);

  const detailsInput = new TextInputBuilder()
    .setCustomId('ticket:description')
    .setLabel('Describe your request')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('e.g. I need a SA-MP skin based on a reference image...')
    .setMinLength(5)
    .setMaxLength(1000)
    .setRequired(true);

  const row = new ActionRowBuilder().addComponents(detailsInput);
  modal.addComponents(row);

  await interaction.showModal(modal);
  logger.info('Ticket modal shown', { user: interaction.user.id, type: selectedType });
}
