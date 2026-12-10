// Schema changes, applied in order. Never edit a migration that has shipped:
// add a new one instead.
export const migrations = [
  {
    name: '001-ingredients',
    up(db) {
      db.exec(`
        CREATE TABLE ingredients (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          unit TEXT NOT NULL,
          min_level REAL NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX ingredients_name ON ingredients (name COLLATE NOCASE);
      `);
    },
  },
  {
    name: '002-counts',
    up(db) {
      db.exec(`
        CREATE TABLE counts (
          id TEXT PRIMARY KEY,
          counted_at TEXT NOT NULL,
          area TEXT,
          note TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX counts_counted_at ON counts (counted_at);
        CREATE TABLE count_lines (
          count_id TEXT NOT NULL REFERENCES counts (id) ON DELETE CASCADE,
          ingredient_id TEXT NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
          quantity REAL NOT NULL,
          PRIMARY KEY (count_id, ingredient_id)
        );
        CREATE INDEX count_lines_ingredient ON count_lines (ingredient_id);
      `);
    },
  },
  {
    name: '003-ingredient-areas',
    up(db) {
      db.exec(`
        ALTER TABLE ingredients ADD COLUMN area TEXT NOT NULL DEFAULT 'dry';
        UPDATE ingredients SET area = 'fridge' WHERE category IN ('fish', 'produce');
        UPDATE ingredients SET area = 'bar' WHERE category = 'drinks';
      `);
    },
  },
  {
    name: '004-suppliers',
    up(db) {
      db.exec(`
        CREATE TABLE suppliers (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX suppliers_name ON suppliers (name COLLATE NOCASE);
      `);
    },
  },
  {
    name: '005-deliveries',
    up(db) {
      db.exec(`
        CREATE TABLE deliveries (
          id TEXT PRIMARY KEY,
          delivered_at TEXT NOT NULL,
          supplier_id TEXT REFERENCES suppliers (id) ON DELETE SET NULL,
          note TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX deliveries_delivered_at ON deliveries (delivered_at);
        CREATE TABLE delivery_lines (
          delivery_id TEXT NOT NULL REFERENCES deliveries (id) ON DELETE CASCADE,
          ingredient_id TEXT NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
          quantity REAL NOT NULL,
          PRIMARY KEY (delivery_id, ingredient_id)
        );
        CREATE INDEX delivery_lines_ingredient ON delivery_lines (ingredient_id);
      `);
    },
  },
  {
    name: '006-delivery-expiry',
    up(db) {
      db.exec(`
        ALTER TABLE delivery_lines ADD COLUMN expires_on TEXT;
        CREATE INDEX delivery_lines_expires_on ON delivery_lines (expires_on) WHERE expires_on IS NOT NULL;
      `);
    },
  },
  {
    name: '007-ingredient-supplier',
    up(db) {
      db.exec('ALTER TABLE ingredients ADD COLUMN supplier_id TEXT REFERENCES suppliers (id) ON DELETE SET NULL');
    },
  },
  {
    name: '008-waste',
    up(db) {
      db.exec(`
        CREATE TABLE waste (
          id TEXT PRIMARY KEY,
          wasted_at TEXT NOT NULL,
          ingredient_id TEXT NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
          quantity REAL NOT NULL,
          reason TEXT NOT NULL,
          note TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX waste_wasted_at ON waste (wasted_at);
        CREATE INDEX waste_ingredient ON waste (ingredient_id);
      `);
    },
  },
  {
    name: '009-delivery-cost',
    up(db) {
      // Price per unit in satang; NULL when nobody entered one.
      db.exec('ALTER TABLE delivery_lines ADD COLUMN unit_cost INTEGER');
    },
  },
  {
    name: '010-waste-cost',
    up(db) {
      // Average unit cost (satang) when the waste was logged, so later price
      // changes do not rewrite what was lost.
      db.exec('ALTER TABLE waste ADD COLUMN unit_cost INTEGER');
    },
  },
  {
    name: '011-menu',
    up(db) {
      db.exec(`
        CREATE TABLE menu_items (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          price INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX menu_items_name ON menu_items (name COLLATE NOCASE);
      `);
    },
  },
  {
    name: '012-recipes',
    up(db) {
      db.exec(`
        CREATE TABLE recipe_lines (
          menu_item_id TEXT NOT NULL REFERENCES menu_items (id) ON DELETE CASCADE,
          ingredient_id TEXT NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
          quantity REAL NOT NULL,
          PRIMARY KEY (menu_item_id, ingredient_id)
        );
      `);
    },
  },
  {
    name: '013-sales',
    up(db) {
      // A day's sales replace the previous entry for that day. The ingredients
      // they used are worked out from the recipes at the time and stored, so
      // changing a recipe later does not rewrite past days.
      db.exec(`
        CREATE TABLE sales_days (
          sold_on TEXT PRIMARY KEY,
          recorded_at TEXT NOT NULL
        );
        CREATE TABLE sales_lines (
          sold_on TEXT NOT NULL REFERENCES sales_days (sold_on) ON DELETE CASCADE,
          menu_item_id TEXT NOT NULL,
          name TEXT NOT NULL,
          quantity INTEGER NOT NULL,
          price INTEGER NOT NULL,
          PRIMARY KEY (sold_on, menu_item_id)
        );
        CREATE TABLE sales_usage (
          sold_on TEXT NOT NULL REFERENCES sales_days (sold_on) ON DELETE CASCADE,
          ingredient_id TEXT NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
          quantity REAL NOT NULL,
          PRIMARY KEY (sold_on, ingredient_id)
        );
      `);
    },
  },
  {
    name: '014-staff',
    up(db) {
      // PINs are stored as a salted scrypt hash, never as digits.
      db.exec(`
        CREATE TABLE staff (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('owner', 'staff')),
          pin_hash TEXT NOT NULL,
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX staff_name ON staff (name COLLATE NOCASE);
      `);
    },
  },
  {
    name: '015-sessions',
    up(db) {
      // Only a hash of each session token is kept, so a copied database
      // cannot be used to sign in.
      db.exec(`
        CREATE TABLE sessions (
          token_hash TEXT PRIMARY KEY,
          staff_id TEXT NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL
        );
        CREATE INDEX sessions_staff ON sessions (staff_id);
      `);
    },
  },
  {
    name: '016-activity',
    up(db) {
      // Who did what. The name is copied in, so the log still reads right
      // after someone is renamed or switched off.
      db.exec(`
        CREATE TABLE activity (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          at TEXT NOT NULL,
          staff_id TEXT,
          staff_name TEXT,
          type TEXT NOT NULL,
          action TEXT NOT NULL,
          summary TEXT NOT NULL,
          subject_id TEXT
        );
        CREATE INDEX activity_at ON activity (at);
        CREATE INDEX activity_type ON activity (type, at);
      `);
    },
  },
];
