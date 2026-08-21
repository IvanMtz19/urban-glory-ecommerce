const express = require('express');
const cors    = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path    = require('path');
const bcrypt  = require('bcryptjs');
const { requireAdmin, requireAuth, createToken } = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 3000;
const VIP_THRESHOLD = 5000;

app.use(cors());
app.use(express.json());

// ── SQLite ─────────────────────────────────────────────────────────────────
const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, err => {
  if (err) { console.error(err.message); process.exit(1); }
  console.log(`🗄️  SQLite → ${dbPath}`);
});
db.run('PRAGMA foreign_keys = ON');

// ── Promise helpers ────────────────────────────────────────────────────────
const query = (sql, p = []) => new Promise((res, rej) =>
  db.all(sql, p, (e, rows) => e ? rej(e) : res(rows)));
const get = (sql, p = []) => new Promise((res, rej) =>
  db.get(sql, p, (e, row) => e ? rej(e) : res(row)));
const run = (sql, p = []) => new Promise((res, rej) =>
  db.run(sql, p, function(e) { e ? rej(e) : res(this); }));

// ════════════════════════════════════════════════════════════
//  AUTH — Rutas PÚBLICAS
// ════════════════════════════════════════════════════════════

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role = 'customer' } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'name, email y password son requeridos.' });

  try {
    const exists = await get('SELECT id FROM users WHERE email = ?', [email]);
    if (exists) return res.status(409).json({ error: 'El email ya está registrado.' });

    const hash   = await bcrypt.hash(password, 10);
    const userId = 'u' + Date.now();
    // Only allow 'customer' self-registration (admin must be seeded)
    const safeRole = role === 'admin' ? 'customer' : role;
    await run('INSERT INTO users (id,name,email,password_hash,role) VALUES (?,?,?,?,?)',
      [userId, name, email, hash, safeRole]);

    const user  = { id: userId, name, email, role: safeRole };
    const token = createToken(user);
    res.status(201).json({ token, user });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email y password requeridos.' });

  try {
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ token: createToken(payload), user: payload });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/auth/me  — verifica token activo
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }));

// ════════════════════════════════════════════════════════════
//  PRODUCTS — GET público, POST/PATCH protegidos
// ════════════════════════════════════════════════════════════

app.get('/api/products', async (req, res) => {
  try {
    const rows = await query(`
      SELECT p.*,
        json_group_array(json_object(
          'id',v.id,'sku',v.sku,'size',v.size,'color',v.color,'colorHex',v.colorHex,'price',v.price
        )) AS variants
      FROM products p LEFT JOIN variants v ON p.id = v.productId
      GROUP BY p.id ORDER BY p.rowid ASC
    `);
    res.json(rows.map(r => ({ ...r, variants: JSON.parse(r.variants).filter(v => v.id !== null) })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/products — SOLO ADMIN
app.post('/api/products', requireAdmin, async (req, res) => {
  const { name, brandId, price, imageUrl, categoryId = 'general', description = '' } = req.body;
  if (!name || !brandId || !price || !imageUrl)
    return res.status(400).json({ error: 'Campos requeridos: name, brandId, price, imageUrl' });

  const newId = 'p' + Date.now();
  const vId   = 'v' + Date.now();
  const sku   = `${brandId.replace(/\s+/g,'').toUpperCase()}-${newId.slice(-5)}`;
  try {
    await run('BEGIN TRANSACTION');
    await run('INSERT INTO products (id,name,brandId,categoryId,description,imageUrl) VALUES (?,?,?,?,?,?)',
      [newId, name, brandId, categoryId, description, imageUrl]);
    await run('INSERT INTO variants (id,productId,sku,size,color,colorHex,price) VALUES (?,?,?,?,?,?,?)',
      [vId, newId, sku, 'UNI', 'Default', '#FFFFFF', parseFloat(price)]);
    await run('COMMIT');
    res.status(201).json({ ok: true, id: newId });
  } catch (e) {
    await run('ROLLBACK').catch(() => {});
    res.status(500).json({ error: e.message });
  }
});

// ════════════════════════════════════════════════════════════
//  CUSTOMERS — SOLO ADMIN
// ════════════════════════════════════════════════════════════
app.get('/api/customers', requireAdmin, async (req, res) => {
  try {
    const customers = await query(`
      SELECT c.*, COALESCE(SUM(o.total),0) AS ltv, COUNT(o.id) AS totalOrders
      FROM customers c LEFT JOIN orders o ON c.id = o.customerId
      GROUP BY c.id ORDER BY ltv DESC
    `);
    res.json(customers.map(c => ({ ...c, isVip: c.ltv >= VIP_THRESHOLD })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ════════════════════════════════════════════════════════════
//  ORDERS
// ════════════════════════════════════════════════════════════
app.get('/api/orders', requireAdmin, async (req, res) => {
  try {
    const rows = await query(`
      SELECT o.*, c.name AS customerName, p.name AS productName, p.imageUrl
      FROM orders o
      LEFT JOIN customers c ON o.customerId = c.id
      LEFT JOIN products  p ON o.productId  = p.id
      ORDER BY o.createdAt DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/orders/:id', requireAdmin, async (req, res) => {
  const { status, premium_packaging_ready } = req.body;
  const fields = []; const vals = [];
  if (status !== undefined)                  { fields.push('status = ?');                  vals.push(status); }
  if (premium_packaging_ready !== undefined) { fields.push('premium_packaging_ready = ?'); vals.push(premium_packaging_ready); }
  if (!fields.length) return res.status(400).json({ error: 'Nada que actualizar' });
  vals.push(req.params.id);
  try {
    await run(`UPDATE orders SET ${fields.join(', ')} WHERE id = ?`, vals);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ════════════════════════════════════════════════════════════
//  ANALYTICS — SOLO ADMIN
// ════════════════════════════════════════════════════════════
app.get('/api/analytics', requireAdmin, async (req, res) => {
  try {
    const [totals]    = await query(`SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*) AS orderCount FROM orders WHERE status != 'cancelado'`);
    const [avgTicket] = await query(`SELECT COALESCE(AVG(total),0) AS avgTicket FROM orders WHERE status != 'cancelado'`);
    const topProducts = await query(`
      SELECT p.name, p.imageUrl, SUM(o.total) AS revenue, COUNT(o.id) AS sales
      FROM orders o JOIN products p ON o.productId = p.id
      GROUP BY o.productId ORDER BY sales DESC LIMIT 3
    `);
    const monthly = await query(`
      SELECT strftime('%Y-%m', createdAt) AS month, COALESCE(SUM(total),0) AS revenue
      FROM orders GROUP BY month ORDER BY month ASC
    `);
    res.json({ totalRevenue: totals.revenue, totalOrders: totals.orderCount, avgTicket: avgTicket.avgTicket, conversionRate: 68.4, topProducts, monthly });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /api/my-orders — CLIENTE AUTENTICADO ───────────────────────────────
app.get('/api/my-orders', requireAuth, async (req, res) => {
  try {
    const customer = await get('SELECT id FROM customers WHERE email = ?', [req.user.email]);
    if (!customer) return res.json([]);
    const orders = await query(`
      SELECT o.*, p.name AS productName, p.imageUrl
      FROM orders o JOIN products p ON o.productId = p.id
      WHERE o.customerId = ?
      ORDER BY o.createdAt DESC
    `, [customer.id]);
    res.json(orders);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /api/orders — CLIENTE CREA UN PEDIDO ──────────────────────────────
app.post('/api/orders', requireAuth, async (req, res) => {
  const { productId, variantId, total, qty = 1 } = req.body;
  if (!productId || !total)
    return res.status(400).json({ error: 'productId y total son requeridos.' });

  try {
    // Buscar o crear registro de customer vinculado al usuario autenticado
    let customer = await get('SELECT id FROM customers WHERE email = ?', [req.user.email]);
    if (!customer) {
      const cId = 'c_' + Date.now();
      await run(
        'INSERT INTO customers (id, name, email, source, points, joined) VALUES (?,?,?,?,?,?)',
        [cId, req.user.name, req.user.email, 'Web', 0, new Date().toISOString().slice(0, 10)]
      );
      customer = { id: cId };
    }

    const orderId = 'ord_' + Date.now();
    await run(
      'INSERT INTO orders (id, customerId, productId, status, total, premium_packaging_ready, createdAt) VALUES (?,?,?,?,?,?,?)',
      [orderId, customer.id, productId, 'pendiente', Number(total), 0, new Date().toISOString().slice(0, 10)]
    );

    res.status(201).json({ ok: true, orderId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`🚀 Urban Glory API → http://localhost:${PORT}`));
