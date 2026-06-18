// Central place for shared enums & types used across models, controllers and services.
// Keeping these in one file makes it easy for the frontend team to mirror the same
// contracts in src/types/index.ts on the client side.

export type UserRole = "owner" | "staff" | "admin";

export type DeliverySlot = "1hr" | "2hr" | "5hr";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "COD" | "UPI" | "CARD";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

// Multiplier + flat fee applied on top of item subtotal depending on how urgent
// the requested delivery slot is. Centralised here so pricing logic never drifts
// between the cart preview (frontend) and the authoritative order total (backend).
export const DELIVERY_SLOT_CONFIG: Record<
  DeliverySlot,
  { label: string; etaHours: number; flatFee: number }
> = {
  "1hr": { label: "Express - 1 hour", etaHours: 1, flatFee: 99 },
  "2hr": { label: "Priority - 2 hours", etaHours: 2, flatFee: 49 },
  "5hr": { label: "Standard - 5 hours", etaHours: 5, flatFee: 19 },
};

export interface JwtPayload {
  userId: string;
  shopId: string;
  role: UserRole;
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  category?: string;
}
