import config from '../config/index.js';
import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { PermissionLevel } from '../constants/index.js';

/**
 * Permission middleware.
 *
 * Determines the effective permission level of a user by checking:
 *   1. Admin user IDs (highest override)
 *   2. Staff role membership
 *   3. Blacklist status (blocks access)
 *
 * @param {import('discord.js').GuildMember} member
 * @returns {Promise<number>} one of PermissionLevel
 */
export async function getPermissionLevel(member) {
  if (!member) return PermissionLevel.USER;

  const userId = member.id;

  // Admin override (config-driven, no DB needed).
  if (config.ADMIN_USER_IDS.includes(userId)) return PermissionLevel.ADMIN;

  // Blacklist check (DB).
  try {
    const staff = await prisma.staff.findUnique({ where: { id: userId } });
    if (staff?.isBlacklisted) return PermissionLevel.USER;
  } catch (err) {
    logger.error('Permission check: DB read failed', { userId, error: err.message });
  }

  // Staff role membership.
  const hasStaffRole = member.roles.cache.some((r) => config.STAFF_ROLE_IDS.includes(r.id));
  if (hasStaffRole) return PermissionLevel.STAFF;

  return PermissionLevel.USER;
}

/**
 * Guard: throw if the member lacks the required permission level.
 * @param {import('discord.js').GuildMember} member
 * @param {number} required
 */
export async function requirePermission(member, required) {
  const level = await getPermissionLevel(member);
  if (level < required) {
    throw new Error('INSUFFICIENT_PERMISSIONS');
  }
  return level;
}

export { PermissionLevel };
