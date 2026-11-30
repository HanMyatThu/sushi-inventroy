// Units staff count in. Kept short on purpose: every unit here must be easy
// to count by eye or on a kitchen scale.
export const UNITS = [
  { id: 'kg', label: 'kg', step: 0.1 },
  { id: 'g', label: 'g', step: 50 },
  { id: 'l', label: 'L', step: 0.5 },
  { id: 'ml', label: 'ml', step: 100 },
  { id: 'pcs', label: 'pieces', step: 1 },
  { id: 'pack', label: 'packs', step: 1 },
  { id: 'box', label: 'boxes', step: 1 },
  { id: 'bottle', label: 'bottles', step: 1 },
  { id: 'bag', label: 'bags', step: 1 },
];

export function getUnit(id) {
  return UNITS.find((unit) => unit.id === id);
}
