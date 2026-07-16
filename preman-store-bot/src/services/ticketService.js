import config from '../config/index.js';
import prisma from '../database/prisma.js';
import { baseEmbed } from '../embeds/baseEmbed.js';
import { OrderStatus } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * Ticket service — encapsulates all business logic for creating and managing
 * tickets. Keeps Discord/Prisma concerns out of command & interaction files.
 */

/**
 * Generate the next sequential ticket id, e.g. "ticket-001".
 * Uses the count of existing tickets (portable across SQLite/Postgres).
 * @returns {Promise<string>}
 */
async function nextTicketId() {
  const count = await prisma.ticket.count();
  const n = (count + 1).toString().padStart(3, '0');
  return `ticket-${n}`;
}

/**
 * Create a ticket: a private channel + DB records + opening embed.
 *
 * @param {Object} params
 * @param {import('discord.js').Guild} params.guild
 * @param {import('discord.js').User} params.customer
 * @param {string} params.type - one of TICKET_TYPE_LIST
 * @param {string} params.description
 * @returns {Promise<{id: string, channel: import('discord.js').TextChannel}>}
 */
export async function createTicket({ guild, customer, type, description }) {
  if (!guild) throw new Error('Tickets can only be created inside a server.');

  const ticketId = await nextTicketId();

  // Create the private ticket channel under the configured category.
  const channel = await guild.channels.create({
    name: ticketId,
    type: 0, // GUILD_TEXT
    parent: config.TICKET_CATEGORY_ID || undefined,
    permissionOverwrites: [
      { id: guild.roles.everyone.id, deny: ['ViewChannel'] },
      { id: customer.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
      ...config.STAFF_ROLE_IDS.map((rid) => ({
        id: rid,
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
      })),
    ],
  });

  // Persist ticket + linked order in a transaction.
  const ticket = await prisma.$transaction(async (tx) => {
    const created = await tx.ticket.create({
      data: { id: ticketId, channelId: channel.id, customerId: customer.id, type, status: OrderStatus.WAITING },
    });
    await tx.order.create({
      data: { ticketId: created.id, type, status: OrderStatus.WAITING },
    });
    return created;
  });

  // Opening embed inside the ticket channel.
  const embed = baseEmbed({
    title: `🎫 ${ticketId}`,
    description: `New order opened by <@${customer.id}>.`,
  }).addFields(
    { name: 'Customer', value: `<@${customer.id}>`, inline: true },
    { name: 'Order Type', value: type, inline: true },
    { name: 'Status', value: OrderStatus.WAITING, inline: true },
    { name: 'Created At', value: new Date().toUTCString(), inline: true },
    { name: 'Details', value: description || '—' },
  );

  await channel.send({ content: `<@${customer.id}>`, embeds: [embed] });
  logger.info('Ticket channel created', { ticketId, channel: channel.id });

  return { id: ticketId, channel };
}
