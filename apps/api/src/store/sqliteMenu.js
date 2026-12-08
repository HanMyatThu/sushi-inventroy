import { randomUUID } from 'node:crypto';

function toItem(row) {
  return { id: row.id, name: row.name, price: row.price, createdAt: row.created_at, updatedAt: row.updated_at };
}

// Dishes on the menu. Prices are in satang.
export function createSqliteMenuStore(db) {
  const all = db.prepare('SELECT * FROM menu_items ORDER BY name COLLATE NOCASE');
  const one = db.prepare('SELECT * FROM menu_items WHERE id = ?');
  const byName = db.prepare('SELECT id FROM menu_items WHERE name = ? COLLATE NOCASE');
  const insert = db.prepare(`
    INSERT INTO menu_items (id, name, price, created_at, updated_at)
    VALUES (@id, @name, @price, @createdAt, @updatedAt)
  `);
  const change = db.prepare(
    'UPDATE menu_items SET name = @name, price = @price, updated_at = @updatedAt WHERE id = @id',
  );
  const del = db.prepare('DELETE FROM menu_items WHERE id = ?');
  const recipeOf = db.prepare(`
    SELECT r.ingredient_id, r.quantity, i.name, i.unit FROM recipe_lines r
    JOIN ingredients i ON i.id = r.ingredient_id
    WHERE r.menu_item_id = ? ORDER BY i.name COLLATE NOCASE
  `);
  const allRecipes = db.prepare('SELECT menu_item_id, ingredient_id, quantity FROM recipe_lines');
  const clearRecipe = db.prepare('DELETE FROM recipe_lines WHERE menu_item_id = ?');
  const addLine = db.prepare('INSERT INTO recipe_lines (menu_item_id, ingredient_id, quantity) VALUES (?, ?, ?)');
  const replaceRecipe = db.transaction((id, lines) => {
    clearRecipe.run(id);
    for (const line of lines) addLine.run(id, line.ingredientId, line.quantity);
  });

  function get(id) {
    const row = one.get(id);
    return row ? toItem(row) : null;
  }

  return {
    list: () => all.all().map(toItem),
    get,
    findIdByName: (name) => byName.get(name)?.id ?? null,
    create(data) {
      const now = new Date().toISOString();
      const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      insert.run(item);
      return item;
    },
    update(id, data) {
      return change.run({ ...data, id, updatedAt: new Date().toISOString() }).changes ? get(id) : null;
    },
    remove: (id) => del.run(id).changes > 0,
    recipe(id) {
      return recipeOf.all(id).map((row) => ({
        ingredientId: row.ingredient_id,
        name: row.name,
        unit: row.unit,
        quantity: row.quantity,
      }));
    },
    // Map of menu item id → [{ ingredientId, quantity }], for usage maths.
    allRecipes() {
      const map = new Map();
      for (const row of allRecipes.all()) {
        const list = map.get(row.menu_item_id) ?? [];
        list.push({ ingredientId: row.ingredient_id, quantity: row.quantity });
        map.set(row.menu_item_id, list);
      }
      return map;
    },
    setRecipe(id, lines) {
      replaceRecipe(id, lines);
      return this.recipe(id);
    },
  };
}
