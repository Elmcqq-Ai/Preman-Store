import 'dotenv/config';
import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import config from './config/index.js';
import logger from './utils/logger.js';
import prisma from './database/prisma.js';
import { loadModules } from './utils/loadModules.js';

/**
 * Preman Store Discord Bot — application entry point.
 *
 * Responsibilities:
 *   - Validate env & boot logger/DB
 *   - Instantiate the discord.js client with the minimum required intents
 *   - Load commands, events, and interaction components via generic loaders
 *   - Register slash commands (guild-scoped when GUILD_ID is set)
 *   - Login and manage graceful shutdown
 */

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message],
});

// Registry maps shared across the app.
client.commands = new Collection(); // commandName -> command module
client.buttons = new Collection(); // customId -> handler
client.selectMenus = new Collection(); // customId -> handler
client.modals = new Collection(); // customId -> handler

/**
 * Register all slash commands with Discord.
 * Uses guild commands when GUILD_ID is set (instant updates in dev);
 * otherwise registers globally (can take up to an hour to propagate).
 */
async function registerSlashCommands() {
  const commands = [...client.commands.values()].map((c) => c.data.toJSON());
  if (config.GUILD_ID) {
    const guild = await client.guilds.fetch(config.GUILD_ID);
    await guild.commands.set(commands);
    logger.info(`Registered ${commands.length} guild commands`, { guild: config.GUILD_ID });
  } else {
    await client.application.commands.set(commands);
    logger.info(`Registered ${commands.length} global commands`);
  }
}

async function bootstrap() {
  // 1. Load command modules.
  await loadModules('commands', (cmd) => {
    if (!cmd.data?.name) {
      logger.warn(`Command missing data.name, skipping: ${cmd.data?.name || 'unknown'}`);
      return;
    }
    client.commands.set(cmd.data.name, cmd);
  });

  // 2. Load interaction component handlers (buttons / select menus / modals).
  await loadModules('interactions/buttons', (h) => client.buttons.set(h.customId, h));
  await loadModules('interactions/selectMenus', (h) => client.selectMenus.set(h.customId, h));
  await loadModules('interactions/modals', (h) => client.modals.set(h.customId, h));

  // 3. Load & attach event handlers.
  await loadModules('events', (handler) => {
    if (handler.once) {
      client.once(handler.name, (...args) => handler.execute(...args, client));
    } else {
      client.on(handler.name, (...args) => handler.execute(...args, client));
    }
    logger.debug(`Registered event: ${handler.name}`);
  });

  // 4. Verify DB connection.
  await prisma.$connect();
  logger.info('Database connected');

  // 5. Register commands and log in.
  await client.login(config.DISCORD_TOKEN);
}

// Graceful shutdown.
async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down...`);
  await prisma.$disconnect();
  client.destroy();
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Expose registerSlashCommands for the ready event.
client.registerSlashCommands = registerSlashCommands;

bootstrap().catch((err) => {
  logger.error('Bootstrap failed', { error: err.message, stack: err.stack });
  process.exit(1);
});

export default client;
