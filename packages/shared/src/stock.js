// Low means counted and under the minimum. An ingredient that was never
// counted is not low; it is unknown, and the app says so separately.
export function isLowStock(minLevel, quantity) {
  return quantity !== null && quantity !== undefined && quantity < minLevel;
}
