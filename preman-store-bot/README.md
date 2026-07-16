# Preman Store Discord Bot

Production-ready Discord bot for **Preman Store**, a digital service store focused on
GTA San Andreas Multiplayer (SA-MP). Built with a clean, modular architecture designed
for long-term growth.

> **Status:** Foundation phase. Core scaffolding, database, config, logging, bot core,
> and two example commands (`/catalog`, `/order` ticket flow) are in place. Further
> features (order management, payment, delivery, review, staff, stats, announce, logging)
> will be built incrementally on top of this foundation.

---

## Architecture

The bot follows **Clean Architecture / SOLID** principles:

```
preman-store-bot/
├── src/
│   ├── index.js              # Entry point: boot, loaders, login, graceful shutdown
│   ├── commands/             # Slash commands (info/, ticket/, ...)
│   ├── events/              # Discord event handlers (ready, interactionCreate router)
│   ├── interactions/        # Buttons, Select Menus, Modals (decoupled handlers)
│   │   ├── buttons/
│   │   ├── selectMenus/
│   │   └── modals/
│   ├── embeds/              # Reusable embed builders (baseEmbed + tones)
│   ├── services/            # Business logic (ticketService, ...)
│   ├── database/            # Prisma client singleton
│   ├── utils/               # Generic loaders, replyError, formatDate, logger
│   ├── middleware/          # Permission, rate limiting, error handling
│   ├── config/              # Zod-validated environment config (single source)
│   ├── constants/           # Enums: OrderStatus, TicketType, Permissions, Colors
│   └── validators/          # Reusable Zod input schemas
├── prisma/
│   └── schema.prisma        # SQLite schema, designed to migrate to PostgreSQL
├── assets/                  # Static assets (logos, images)
├── transcripts/             # Generated HTML ticket transcripts
├── logs/                    # Winston log output (gitignored)
├── .env.example             # All configurable environment variables
├── package.json
└── README.md
```

### Why this design
- **Single loaders** (`utils/loadModules.js`) eliminate duplicated registration code
  for commands, events, and components.
- **Central config + Zod** validates every env var at boot → fail-fast on misconfiguration.
- **Services layer** keeps Discord/Prisma logic out of command files → testable, reusable.
- **Winston logger** gives a full audit trail of important actions.
- **Prisma + String IDs** makes migrating from SQLite to PostgreSQL a config change, not a rewrite.

### Possible improvements
- Redis-backed rate limiting for multi-instance sharding.
- i18n (multi-language) support.
- Vitest unit/integration tests.
- Sharding for very large guild counts.

---

## Tech Stack

- **Node.js** 22 LTS (code is compatible with Node 20+; `engines` requires >=22)
- **discord.js** v14
- **SQLite** via **Prisma** ORM (Postgres-ready)
- **dotenv**, **winston**, **zod**, **discord-html-transcripts**

Language: **JavaScript (ES Modules)**

---

## Installation

1. **Clone / open** this repo and `cd preman-store-bot`.
2. **Install Node 22 LTS** (or use Node 20+; see note above).
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env and fill in real values (see below)
   ```
5. **Set up the database:**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
6. **Run the bot:**
   ```bash
   npm run dev      # with nodemon (recommended for development)
   # or
   npm start        # production
   ```

---

## Environment Variables

All configurable. See `.env.example` for the full list. Key variables:

| Variable | Purpose |
|----------|---------|
| `DISCORD_TOKEN` | Bot token from Discord Developer Portal |
| `CLIENT_ID` | Application / bot client ID |
| `GUILD_ID` | (Optional) guild for instant command registration in dev |
| `DATABASE_URL` | DB connection string. SQLite: `file:./dev.db`. Postgres: `postgresql://...` |
| `STAFF_ROLE_IDS` | Comma-separated role IDs granted staff access |
| `ADMIN_USER_IDS` | Comma-separated user IDs with admin override |
| `TICKET_CATEGORY_ID` | Category where ticket channels are created |
| `LOG_CHANNEL_ID` | Channel for logs/transcripts |
| `ANNOUNCEMENT_CHANNEL_ID` | Channel for `/announce` |
| `PAYMENT_*` | Dana / QRIS / Bank display info for `/payment` |
| `STORE_*` | Branding: name, footer, logo, colors |
| `RATE_LIMIT_*` | Per-user rate limiting (max + window ms) |

> **Security:** Never commit your real `.env`. No IDs are hardcoded — everything is
> read from configuration. Input validation is enforced via Zod schemas.

---

## Command List (so far)

| Command | Description |
|---------|-------------|
| `/catalog` | Shows the service catalog (reference command) |
| `/order` | Starts the ticket flow: select service type → details modal → creates a ticket channel |

More commands (`/price`, `/faq`, `/tos`, `/claim`, `/payment`, `/deliver`, `/close`,
`/review`, `/addstaff`, `/stats`, `/announce`, …) will be added in subsequent phases.

---

## Deployment

1. Provision a host with **Node 22 LTS**.
2. Set environment variables (use your platform's secret manager; do **not** commit `.env`).
3. For production DB, switch `DATABASE_URL` to PostgreSQL and run `npm run prisma:deploy`.
4. Build/start: `npm install --omit=dev && npm start`.
5. Use a process manager (PM2 / systemd / Docker) to keep the bot alive and restart on crash.

---

## Development Workflow

Build feature by feature. Before adding a feature:
1. Explain the architecture.
2. Explain why the design is chosen.
3. Mention possible improvements.
4. Write production-ready, maintainable code.

Priority is **maintainability over speed** — this bot is expected to grow for years.
