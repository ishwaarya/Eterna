import sqlite3 from 'sqlite3';
import { mkdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { seedProducts } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Use DATABASE_PATH env var when provided (e.g., Render Persistent Disk), else default local path
const dbPath = process.env.DATABASE_PATH
  ? resolve(process.env.DATABASE_PATH)
  : join(__dirname, 'eterna.db');

mkdirSync(dirname(dbPath), { recursive: true });

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at', dbPath);
  }
});

function runQuery(sql, params = []) {
  return new Promise((resolvePromise, rejectPromise) => {
    db.run(sql, params, function (err) {
      if (err) rejectPromise(err);
      else resolvePromise(this);
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolvePromise, rejectPromise) => {
    db.get(sql, params, (err, row) => {
      if (err) rejectPromise(err);
      else resolvePromise(row);
    });
  });
}

function allQuery(sql, params = []) {
  return new Promise((resolvePromise, rejectPromise) => {
    db.all(sql, params, (err, rows) => {
      if (err) rejectPromise(err);
      else resolvePromise(rows);
    });
  });
}

async function seedInitialData() {
  const productRow = await getQuery('SELECT COUNT(*) as count FROM products');
  if (productRow && productRow.count < 24) {
    console.log('Synchronizing complete 24-product catalogue to database...');
    for (const p of seedProducts) {
      await runQuery(
        `INSERT OR REPLACE INTO products (id, sku, name, category, material, price, heel, slug, image, colors)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.sku, p.name, p.category, p.material, p.price, p.heel, p.slug, p.image, p.colors]
      );
    }
    console.log('Successfully synchronized 24 products into SQLite database.');
  }

  const orderRow = await getQuery('SELECT COUNT(*) as count FROM orders');
  if (orderRow && orderRow.count === 0) {
    console.log('Seeding initial order history...');
    const initialOrders = [
      {
        orderNumber: 'ET-ORD-0001',
        email: 'priya@example.com',
        firstName: 'Priya',
        lastName: 'Mehta',
        address: '42 Marine Drive, Apt 7B',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400020',
        phone: '+91 98765 43210',
        shippingMethod: 'Express Delivery',
        subtotal: 16998,
        shippingCost: 0,
        total: 16998,
        status: 'Delivered',
        createdAt: '2026-08-12 14:30:00',
        items: [
          { product_id: 1, name: 'Aurelia Stiletto', size: '38', color: '#000000', qty: 1, price: 8999 },
          { product_id: 5, name: 'Élan Slingback', size: '38', color: '#f5f0e8', qty: 1, price: 7999 },
        ],
      },
      {
        orderNumber: 'ET-ORD-0002',
        email: 'priya@example.com',
        firstName: 'Priya',
        lastName: 'Mehta',
        address: '42 Marine Drive, Apt 7B',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400020',
        phone: '+91 98765 43210',
        shippingMethod: 'Standard Delivery',
        subtotal: 9499,
        shippingCost: 500,
        total: 9999,
        status: 'Delivered',
        createdAt: '2026-06-28 10:15:00',
        items: [
          { product_id: 2, name: 'Celeste Pump', size: '37', color: '#e8d5a3', qty: 1, price: 9499 },
        ],
      },
      {
        orderNumber: 'ET-ORD-0003',
        email: 'priya@example.com',
        firstName: 'Priya',
        lastName: 'Mehta',
        address: '42 Marine Drive, Apt 7B',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400020',
        phone: '+91 98765 43210',
        shippingMethod: 'Standard Delivery',
        subtotal: 19298,
        shippingCost: 0,
        total: 19298,
        status: 'Delivered',
        createdAt: '2026-03-03 16:45:00',
        items: [
          { product_id: 3, name: 'Noire Stiletto', size: '38', color: '#1a1a1a', qty: 1, price: 9999 },
          { product_id: 8, name: 'Luna Slingback', size: '38', color: '#c0c0c0', qty: 1, price: 9299 },
        ],
      },
    ];

    for (const ord of initialOrders) {
      const result = await runQuery(
        `INSERT INTO orders (
          orderNumber, email, firstName, lastName, address, city, state, pincode, phone,
          shippingMethod, subtotal, shippingCost, total, status, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ord.orderNumber, ord.email, ord.firstName, ord.lastName, ord.address,
          ord.city, ord.state, ord.pincode, ord.phone, ord.shippingMethod,
          ord.subtotal, ord.shippingCost, ord.total, ord.status, ord.createdAt,
        ]
      );
      const orderId = result.lastID;
      for (const item of ord.items) {
        await runQuery(
          `INSERT INTO order_items (order_id, product_id, name, size, color, qty, price)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [orderId, item.product_id, item.name, item.size, item.color, item.qty, item.price]
        );
      }
    }
  }
}

export const dbReady = (async () => {
  await runQuery('PRAGMA foreign_keys = ON');

  await runQuery(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      sku TEXT UNIQUE,
      name TEXT,
      category TEXT,
      material TEXT,
      price INTEGER,
      heel TEXT,
      slug TEXT UNIQUE,
      image TEXT,
      colors TEXT
    )
  `);

  const productCols = await allQuery('PRAGMA table_info(products)');
  if (!productCols.some((col) => col.name === 'colors')) {
    await runQuery('ALTER TABLE products ADD COLUMN colors TEXT');
  }

  await runQuery(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderNumber TEXT UNIQUE,
      email TEXT,
      firstName TEXT,
      lastName TEXT,
      address TEXT,
      city TEXT,
      state TEXT,
      pincode TEXT,
      phone TEXT,
      shippingMethod TEXT,
      subtotal INTEGER,
      shippingCost INTEGER,
      total INTEGER,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const orderCols = await allQuery('PRAGMA table_info(orders)');
  if (!orderCols.some((col) => col.name === 'orderNumber')) {
    await runQuery('ALTER TABLE orders ADD COLUMN orderNumber TEXT');
  }

  await runQuery(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      name TEXT,
      size TEXT,
      color TEXT,
      qty INTEGER,
      price INTEGER,
      FOREIGN KEY(order_id) REFERENCES orders(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      subscribedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT,
      city TEXT,
      preferredDate TEXT,
      notes TEXT,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await seedInitialData();
})().catch((err) => {
  console.error('Database initialization error:', err);
  throw err;
});

export function checkDatabaseHealth() {
  return getQuery('SELECT COUNT(*) AS productCount FROM products');
}

export default db;
