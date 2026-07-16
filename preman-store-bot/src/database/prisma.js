import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma client.
 *
 * Reuses a single instance across the process to avoid exhausting
 * database connections (important for serverless / long-running bots).
 *
 * @type {PrismaClient}
 */
const prisma = globalThis.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

export default prisma;
