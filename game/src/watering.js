// The watering can in the gardener's hand: a small tank that empties as plots are
// watered and is refilled at the well. No water, no watering.
export const CAN_CAPACITY = 100;
export const CAN_PER_WATERING = 20;
export const WATER_PER_WATERING = 60;

/** A fresh can, full from the well. */
export function freshCan() {
  return { water: CAN_CAPACITY, capacity: CAN_CAPACITY };
}

/** True when the can holds enough for one more watering. */
export function canWater(can) {
  return can.water >= CAN_PER_WATERING;
}

/** Spend one watering from the can. Returns false when it is too empty. */
export function pourCan(can) {
  if (!canWater(can)) return false;
  can.water -= CAN_PER_WATERING;
  return true;
}

/** Fill the can back to the brim at the well. */
export function refillCan(can) {
  can.water = can.capacity;
}
