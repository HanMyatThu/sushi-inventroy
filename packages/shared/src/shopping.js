import { roundQuantity } from './counts.js';
import { getUnit } from './units.js';

// How much to order so stock gets back to twice the minimum (one full
// minimum of buffer), rounded up to the unit's step: 1 bag, 0.5 L, 50 g.
export function suggestedOrder(minLevel, quantity, unitId) {
  const step = getUnit(unitId)?.step ?? 1;
  const missing = minLevel * 2 - (quantity ?? 0);
  if (missing <= 0) return 0;
  return roundQuantity(Math.ceil(roundQuantity(missing / step)) * step);
}
