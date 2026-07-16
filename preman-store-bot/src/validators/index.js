import { z } from 'zod';

/**
 * Reusable Zod schemas for validating user/command inputs.
 * Keeping these in one place prevents duplicated validation logic.
 */

/** Validate a 1–5 star rating. */
export const ratingSchema = z
  .number()
  .int()
  .min(1, 'Rating must be at least 1')
  .max(5, 'Rating must be at most 5');

/** Validate an optional review comment. */
export const commentSchema = z
  .string()
  .max(1000, 'Comment must be 1000 characters or fewer')
  .optional()
  .or(z.literal(''));

/** Validate a ticket type against the allowed list. */
export const ticketTypeSchema = z.enum([
  'SA-MP Skin',
  'Weapon',
  'TXD',
  'Logo',
  'Thumbnail',
  'Rendering',
  'Other',
]);

/** Validate a free-text ticket description from a modal. */
export const ticketDescriptionSchema = z
  .string()
  .min(5, 'Please describe your request (min 5 characters)')
  .max(1000, 'Description must be 1000 characters or fewer');

/** Validate an order status against the allowed list. */
export const orderStatusSchema = z.enum([
  'WAITING',
  'CLAIMED',
  'WORKING',
  'PREVIEW SENT',
  'REVISION',
  'COMPLETED',
  'CANCELLED',
]);
