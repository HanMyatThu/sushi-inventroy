// Case- and accent-insensitive "contains" match on the name, so "sake" finds
// "Sake" and "Saké". Every word typed must appear.
function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function searchIngredients(ingredients, query) {
  const words = normalize(query ?? '')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return ingredients;
  return ingredients.filter((item) => {
    const name = normalize(item.name);
    return words.every((word) => name.includes(word));
  });
}
