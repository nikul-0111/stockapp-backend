import { DeliverySlot, DELIVERY_SLOT_CONFIG } from "../types";

// Single source of truth for delivery pricing so it can never drift between
// what the cart preview shows and what the order is actually charged.
export function calculateDeliveryCharge(slot: DeliverySlot): number {
  const config = DELIVERY_SLOT_CONFIG[slot];
  if (!config) {
    throw new Error(`Unknown delivery slot: ${slot}`);
  }
  // Flat fee only for now; swap in distance/weight based logic later without
  // touching any caller of this function.
  return config.flatFee;
}

export function isValidDeliverySlot(value: string): value is DeliverySlot {
  return value === "1hr" || value === "2hr" || value === "5hr";
}
