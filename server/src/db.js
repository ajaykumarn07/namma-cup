import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);

// Keep the upstream driver when installed. Node's bundled SQLite is a fallback
// for environments without native addon builds; it uses the same on-disk DB.
function connect(file) {
  try {
    const Database = require('better-sqlite3');
    return new Database(file);
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND' && error.code !== 'ERR_DLOPEN_FAILED' &&
        !error.message.includes('Could not locate the bindings file')) throw error;
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(file);
    const prepare = db.prepare.bind(db);
    db.prepare = (sql) => {
      const statement = prepare(sql);
      const get = statement.get.bind(statement);
      const all = statement.all.bind(statement);
      // Match the plain row objects returned by the upstream SQLite driver.
      statement.get = (...args) => {
        const row = get(...args);
        return row === undefined ? undefined : { ...row };
      };
      statement.all = (...args) => all(...args).map((row) => ({ ...row }));
      return statement;
    };
    let transactionId = 0;
    db.pragma = (statement) => db.prepare(`PRAGMA ${statement}`).all();
    db.transaction = (work) => (...args) => {
      const savepoint = `namma_transaction_${++transactionId}`;
      db.exec(`SAVEPOINT ${savepoint}`);
      try {
        const result = work(...args);
        db.exec(`RELEASE ${savepoint}`);
        return result;
      } catch (err) {
        db.exec(`ROLLBACK TO ${savepoint}; RELEASE ${savepoint}`);
        throw err;
      }
    };
    return db;
  }
}

export function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = connect(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      art TEXT NOT NULL DEFAULT 'latte',
      price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
      rating REAL NOT NULL DEFAULT 4.5,
      available INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'placed',
      delivery_type TEXT NOT NULL CHECK (delivery_type IN ('delivery','pickup')),
      address TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'cash',
      subtotal_cents INTEGER NOT NULL,
      delivery_fee_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      size TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      qty INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  const orderColumns = db.pragma('table_info(orders)');
  if (!orderColumns.some((column) => column.name === 'currency')) {
    db.exec("ALTER TABLE orders ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD'");
  }
  return db;
}
