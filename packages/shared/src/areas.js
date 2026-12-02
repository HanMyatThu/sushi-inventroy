// Where things are kept. Counting goes one area at a time, in the order
// someone would walk through the kitchen.
export const STORAGE_AREAS = [
  { id: 'fridge', label: 'Fridge' },
  { id: 'freezer', label: 'Freezer' },
  { id: 'dry', label: 'Dry store' },
  { id: 'bar', label: 'Bar' },
  { id: 'other', label: 'Other' },
];

const DEFAULT_AREA = {
  fish: 'fridge',
  produce: 'fridge',
  drinks: 'bar',
};

export function getArea(id) {
  return STORAGE_AREAS.find((area) => area.id === id);
}

// A sensible starting area for a new ingredient of this category.
export function defaultAreaFor(category) {
  return DEFAULT_AREA[category] ?? 'dry';
}
