import { ModalSubmitInteraction } from 'discord.js';
import { ticketDescriptionSchema } from '../../validators/index.js';
import { createTicket } from '../../services/ticketService.js';
import { replyError } from '../../utils/replyError.js';
import logger from '../../utils/logger.js';

export const TICKET_MODAL_ID = 'ticket:details-modal';

/**
 * Modal handler: user submitted order details → create the ticket.
 * Validates input with Zod, then delegates to the ticket service.
 *
 * @param {ModalSubmitInteraction} interaction
 */
export const customId = TICKET_MODAL_ID; // prefix match handled below

export async function execute(interaction) {
  // customId is `${TICKET_MODAL_ID}:${type}` — extract the type.
  const [, type] = interaction.customId.split(':');

  const rawDescription = interaction.fields.getTextInputValue('ticket:description');

  const parsed = ticketDescriptionSchema.safeParse(rawDescription);
  if (!parsed.success) {
    await replyError(interaction, parsed.error.issues[0].message);
    return;
  }

  try {
    const ticket = await createTicket({
      guild: interaction.guild,
      customer: interaction.user,
      type,
      description: parsed.data,
    });

    await interaction.reply({
      content: `✅ Ticket **${ticket.id}** created! Check ${ticket.channel}.`,
      ephemeral: true,
    });
    logger.info('Ticket created via modal', { ticketId: ticket.id, user: interaction.user.id, type });
  } catch (err) {
    logger.error('Ticket creation failed', { error: err.message, stack: err.stack });
    await replyError(interaction, 'Failed to create ticket. Please contact staff.');
  }
}
