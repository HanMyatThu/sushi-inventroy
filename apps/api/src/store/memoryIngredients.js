import { randomUUID } from 'node:crypto';
import { compareByCategory } from '@sushi/shared';

// Keeps ingredients in memory. Used by tests and for quick local runs;
// the SQLite store has the same methods.
export function createMemoryIngredientStore() {
  const items = new Map();

  return {
    list() {
      return [...items.values()].sort(compareByCategory);
    },
    get(id) {
      return items.get(id) ?? null;
    },
    create(data) {
      const now = new Date().toISOString();
      const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      items.set(item.id, item);
      return item;
    },
    update(id, data) {
      const existing = items.get(id);
      if (!existing) return null;
      const item = { ...existing, ...data, id, updatedAt: new Date().toISOString() };
      items.set(id, item);
      return item;
    },
    remove(id) {
      return items.delete(id);
    },
  };
}
