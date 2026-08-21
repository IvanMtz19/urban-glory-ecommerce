// setup.js — Crea todas las tablas incluyendo users
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, err => {
  if (err) { console.error(err.message); process.exit(1); }
  console.log('Conectado a SQLite.');
});

db.run('PRAGMA foreign_keys = ON');

const tables = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'customer'
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, brandId TEXT NOT NULL,
    categoryId TEXT NOT NULL, description TEXT, collection TEXT,
    fabric TEXT, dustCover INTEGER DEFAULT 0, cost REAL DEFAULT 0, imageUrl TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS variants (
    id TEXT PRIMARY KEY, productId TEXT NOT NULL, sku TEXT NOT NULL,
    size TEXT NOT NULL, color TEXT NOT NULL, colorHex TEXT, price REAL NOT NULL,
    FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS inventory (
    variantId TEXT NOT NULL, locationId TEXT NOT NULL, qty INTEGER DEFAULT 0,
    PRIMARY KEY (variantId, locationId),
    FOREIGN KEY (variantId) REFERENCES variants(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT,
    instagramHandle TEXT, locationId TEXT, source TEXT, address TEXT,
    points INTEGER DEFAULT 0, joined TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, customerId TEXT, productId TEXT,
    status TEXT DEFAULT 'pendiente', total REAL DEFAULT 0,
    premium_packaging_ready INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (date('now')),
    FOREIGN KEY (customerId) REFERENCES customers(id),
    FOREIGN KEY (productId)  REFERENCES products(id)
  )`
];

db.serialize(() => {
  tables.forEach(sql => db.run(sql, err => { if (err) console.error(err.message); }));
});

db.close(() => console.log('✅ Setup completado.'));
