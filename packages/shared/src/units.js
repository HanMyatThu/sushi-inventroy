// Units staff count in. Kept short on purpose: every unit here must be easy
// to count by eye or on a kitchen scale.
export const UNITS = [
  { id: 'kg', label: 'kg', step: 0.1 },
  { id: 'g', label: 'g', step: 50 },
  { id: 'l', label: 'L', step: 0.5 },
  { id: 'ml', label: 'ml', step: 100 },
  { id: 'pcs', label: 'pieces', one: 'piece', step: 1 },
  { id: 'pack', label: 'packs', one: 'pack', step: 1 },
  { id: 'box', label: 'boxes', one: 'box', step: 1 },
  { id: 'bottle', label: 'bottles', one: 'bottle', step: 1 },
  { id: 'bag', label: 'bags', one: 'bag', step: 1 },
];

// "1 bag" but "2 bags"; units like kg read the same either way.
export function unitLabel(id, quantity) {
  const unit = getUnit(id);
  if (!unit) return id;
  return quantity === 1 && unit.one ? unit.one : unit.label;
}

export function getUnit(id) {
  return UNITS.find((unit) => unit.id === id);
}
