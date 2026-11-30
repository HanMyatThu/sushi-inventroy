import { CATEGORIES, compareByCategory } from '@sushi/shared';

// Groups ingredients under their category, in shelf order. Categories with no
// ingredients are left out.
export function groupByCategory(ingredients) {
  const sorted = [...ingredients].sort(compareByCategory);
  const groups = [];
  for (const item of sorted) {
    const category = CATEGORIES.find((c) => c.id === item.category) ?? { id: item.category, label: 'Other' };
    const last = groups.at(-1);
    if (last?.category.id === category.id) last.items.push(item);
    else groups.push({ category, items: [item] });
  }
  return groups;
}
