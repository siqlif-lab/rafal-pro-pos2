
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// --- MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

const authorize = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Unauthorized role' });
  }
  next();
};

// --- AUTH ROUTES ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, user: { name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- CATEGORIES & PRODUCTS ---
app.get('/api/categories', (req, res) => {
  const rows = db.prepare('SELECT * FROM categories WHERE is_active = 1').all();
  res.json(rows);
});

app.post('/api/categories', authenticateToken, authorize(['admin']), (req, res) => {
  const { name } = req.body;
  const result = db.prepare('INSERT INTO categories (name) VALUES (?)').run(name);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.get('/api/products', (req, res) => {
  const { category_id } = req.query;
  let query = 'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.is_available = 1';
  const params = [];
  if (category_id) {
    query += ' AND p.category_id = ?';
    params.push(category_id);
  }
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post('/api/products', authenticateToken, authorize(['admin']), (req, res) => {
  const { name, price, category_id, image_url } = req.body;
  const result = db.prepare('INSERT INTO products (name, price, category_id, image_url) VALUES (?, ?, ?, ?)').run(
    name, price, category_id, image_url
  );
  res.status(201).json({ id: result.lastInsertRowid });
});

// --- TABLES ---
app.get('/api/tables', (req, res) => {
  res.json(db.prepare('SELECT * FROM tables').all());
});

app.patch('/api/tables/:id/status', authenticateToken, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE tables SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// --- ORDERS (TRANSACTIONAL) ---
app.post('/api/orders', authenticateToken, (req, res) => {
  const { order_type, table_id, customer_id, items, discount_amount } = req.body;

  const createOrderTransaction = db.transaction((data) => {
    let subtotal = 0;
    data.items.forEach(item => subtotal += (item.unit_price * item.quantity));
    const final_amount = subtotal - (data.discount_amount || 0);
    const order_number = `ORD-${Date.now()}`;

    const orderResult = db.prepare(`
      INSERT INTO orders (order_number, order_type, table_id, customer_id, total_amount, discount_amount, final_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'paid')
    `).run(order_number, data.order_type, data.table_id, data.customer_id, subtotal, data.discount_amount || 0, final_amount);

    const orderId = orderResult.lastInsertRowid;

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
      VALUES (?, ?, ?, ?, ?)
    `);

    data.items.forEach(item => {
      insertItem.run(orderId, item.product_id, item.quantity, item.unit_price, item.unit_price * item.quantity);
    });

    if (data.table_id) {
      db.prepare('UPDATE tables SET status = "empty" WHERE id = ?').run(data.table_id);
    }

    return { id: orderId, order_number };
  });

  try {
    const result = createOrderTransaction({ order_type, table_id, customer_id, items, discount_amount });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- EXPENSES ---
app.get('/api/expenses', authenticateToken, authorize(['admin']), (req, res) => {
  const rows = db.prepare('SELECT * FROM expenses ORDER BY created_at DESC').all();
  res.json(rows);
});

app.post('/api/expenses', authenticateToken, authorize(['admin', 'cashier']), (req, res) => {
  const { title, amount, category } = req.body;
  db.prepare('INSERT INTO expenses (title, amount, category) VALUES (?, ?, ?)').run(title, amount, category);
  res.status(201).json({ success: true });
});

// --- REPORTS ---
app.get('/api/reports/daily', authenticateToken, authorize(['admin']), (req, res) => {
  const sales = db.prepare('SELECT SUM(final_amount) as total FROM orders WHERE DATE(created_at) = DATE("now") AND status = "paid"').get();
  const exp = db.prepare('SELECT SUM(amount) as total FROM expenses WHERE DATE(created_at) = DATE("now")').get();
  
  const revenue = sales.total || 0;
  const costs = exp.total || 0;
  
  res.json({
    date: new Date().toISOString().split('T')[0],
    revenue,
    expenses: costs,
    net_profit: revenue - costs
  });
});

// --- CUSTOMERS ---
app.get('/api/customers', (req, res) => {
  const { phone } = req.query;
  if (phone) {
    return res.json(db.prepare('SELECT * FROM customers WHERE phone LIKE ?').all(`%${phone}%`));
  }
  res.json(db.prepare('SELECT * FROM customers').all());
});

// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Rafal Pro Backend running on port ${PORT}`));
