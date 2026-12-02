import { getUnit } from '@sushi/shared';

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });

// "2.5 kg", "12 pieces". Unknown units fall back to their id.
export function formatQuantity(value, unitId) {
  const unit = getUnit(unitId);
  return `${number.format(value)} ${unit?.label ?? unitId}`;
}
