/**
 * Application-wide constants and enumerations.
 * Centralizing enums here avoids magic strings scattered across the codebase
 * and makes the ticket/order lifecycle easy to reason about.
 */

/** Ticket / order lifecycle statuses. */
export const OrderStatus = {
  WAITING: 'WAITING',
  CLAIMED: 'CLAIMED',
  WORKING: 'WORKING',
  PREVIEW_SENT: 'PREVIEW SENT',
  REVISION: 'REVISION',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

/** All statuses as an array (useful for select menus / validation). */
export const ORDER_STATUS_LIST = Object.values(OrderStatus);

/** Selectable ticket/order types chosen by the customer. */
export const TicketType = {
  SKIN: 'SA-MP Skin',
  WEAPON: 'Weapon',
  TXD: 'TXD',
  LOGO: 'Logo',
  THUMBNAIL: 'Thumbnail',
  RENDERING: 'Rendering',
  OTHER: 'Other',
};

export const TICKET_TYPE_LIST = Object.values(TicketType);

/** Supported payment methods. */
export const PaymentMethod = {
  DANA: 'DANA',
  QRIS: 'QRIS',
  BANK: 'BANK',
};

export const PAYMENT_METHOD_LIST = Object.values(PaymentMethod);

/** Permission levels (ascending). */
export const PermissionLevel = {
  USER: 0,
  STAFF: 1,
  ADMIN: 2,
  OWNER: 3,
};

/** Embed colors resolved from config at runtime via getColors(). */
export const ColorKey = {
  PRIMARY: 'STORE_COLOR_PRIMARY',
  SUCCESS: 'STORE_COLOR_SUCCESS',
  ERROR: 'STORE_COLOR_ERROR',
  INFO: 'STORE_COLOR_INFO',
};

/** Rating bounds for the review system. */
export const RATING_MIN = 1;
export const RATING_MAX = 5;
