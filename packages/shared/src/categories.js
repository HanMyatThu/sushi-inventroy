// Groups that match how a sushi kitchen is laid out, so a list reads in the
// same order as the shelves and fridges.
export const CATEGORIES = [
  { id: 'fish', label: 'Fish and seafood' },
  { id: 'rice', label: 'Rice and grains' },
  { id: 'produce', label: 'Vegetables and fruit' },
  { id: 'sauces', label: 'Sauces and seasoning' },
  { id: 'dry', label: 'Dry goods' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'packaging', label: 'Packaging and takeaway' },
  { id: 'other', label: 'Other' },
];

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id);
}

// Sorts by category in shelf order, then by name.
export function compareByCategory(a, b) {
  const order = (item) => {
    const index = CATEGORIES.findIndex((category) => category.id === item.category);
    return index === -1 ? CATEGORIES.length : index;
  };
  return order(a) - order(b) || a.name.localeCompare(b.name);
}
