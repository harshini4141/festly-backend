import express from 'express';
import cors from 'cors';
import { initDb, query } from './db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - CORS with credentials support
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'https://festly-6c3f1.web.app',
  'https://festly-6c3f1.firebaseapp.com'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Helper function to generate IDs similar to previous format
const generateId = (type) => {
  const stamp = Date.now().toString(36);
  if (type === 'vendor') return `V${stamp}`;
  if (type === 'order') return `O${stamp}`;
  if (type === 'user') return `U${stamp}`;
  return stamp;
};

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// ============================================
// AUTH ENDPOINTS
// ============================================

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, role = 'customer', phone = null, address = null, serviceType = null, location = null } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields: name, email, password' });
    }
    
    // Validate vendor-specific fields
    if (role === 'vendor' && (!serviceType || !location)) {
      return res.status(400).json({ success: false, message: 'Vendors must provide serviceType and location' });
    }
    
    const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const id = generateId('user');
    const hash = await bcrypt.hash(password, 10);
    const createdAt = new Date();
    
    // Insert into users table
    await query(
      `INSERT INTO users (id, name, email, password_hash, role, phone, address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, email, hash, role, phone, address, createdAt]
    );
    
    // If vendor, also add to vendors table
    if (role === 'vendor') {
      const vendorId = generateId('vendor');
      await query(
        `INSERT INTO vendors (id, name, service_type, location, phone, email, rating, orders_completed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
        [vendorId, name, serviceType, location, phone, email, createdAt]
      );
    }
    
    const token = jwt.sign({ sub: id, role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ success: true, data: { id, name, email, role, phone, address, createdAt: createdAt.toISOString() }, token });
  } catch (error) {
    console.error('Error signup:', error);
    res.status(500).json({ success: false, message: 'Failed to sign up' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Missing email or password' });
    const rows = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (role && role !== user.role) return res.status(403).json({ success: false, message: 'Role mismatch' });
    const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address, createdAt: new Date(user.created_at).toISOString() }, token });
  } catch (error) {
    console.error('Error login:', error);
    res.status(500).json({ success: false, message: 'Failed to login' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Missing token' });
    const payload = jwt.verify(token, JWT_SECRET);
    const rows = await query('SELECT * FROM users WHERE id = ?', [payload.sub]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    const u = rows[0];
    res.json({ success: true, data: { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, address: u.address, createdAt: new Date(u.created_at).toISOString() } });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

// ============================================
// USERS ENDPOINTS (read-only for dashboard lists)
// ============================================

// GET /api/users?role=vendor|customer
app.get('/api/users', async (req, res) => {
  try {
    const role = req.query.role ? String(req.query.role).trim() : null;
    let sql = 'SELECT id, name, email, role, phone, address, created_at FROM users';
    const params = [];
    if (role) {
      sql += ' WHERE role = ?';
      params.push(role);
    }
    sql += ' ORDER BY created_at DESC';
    const rows = await query(sql, params);
    const data = rows.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      phone: r.phone,
      address: r.address,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : null,
    }));
    res.json({ success: true, data, count: data.length });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// POST /api/auth/forgot-password - Request password reset
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
    
    const users = await query('SELECT id, email, name FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      // Don't reveal if email exists or not for security
      return res.json({ success: true, message: 'If the email exists, a reset link will be sent' });
    }
    
    const user = users[0];
    const resetToken = jwt.sign({ sub: user.id, type: 'password-reset' }, JWT_SECRET, { expiresIn: '1h' });
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const createdAt = new Date();
    
    await query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at, created_at) VALUES (?, ?, ?, ?)',
      [user.id, resetToken, expiresAt, createdAt]
    );
    
    // In production, send email with reset link here
    // For now, return token in response (DEV ONLY - remove in production)
    res.json({ 
      success: true, 
      message: 'Password reset instructions sent to email',
      // DEV ONLY: Include token in response for testing
      devToken: resetToken,
      devResetUrl: `http://localhost:5173/reset-password?token=${resetToken}`
    });
  } catch (error) {
    console.error('Error forgot password:', error);
    res.status(500).json({ success: false, message: 'Failed to process request' });
  }
});

// POST /api/auth/reset-password - Reset password with token
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    
    // Verify token
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
      if (payload.type !== 'password-reset') {
        return res.status(401).json({ success: false, message: 'Invalid reset token' });
      }
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    
    // Check if token exists and is not used
    const tokens = await query(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND used = FALSE AND expires_at > NOW()',
      [token]
    );
    
    if (tokens.length === 0) {
      return res.status(401).json({ success: false, message: 'Token has expired or already been used' });
    }
    
    // Hash new password and update user
    const hash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, payload.sub]);
    
    // Mark token as used
    await query('UPDATE password_reset_tokens SET used = TRUE WHERE token = ?', [token]);
    
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error reset password:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password' });
  }
});

// ============================================
// VENDOR ENDPOINTS
// ============================================

// POST /api/vendors - Add new vendor
app.post('/api/vendors', async (req, res) => {
  try {
    const { name, serviceType, location, contact } = req.body;
    if (!name || !serviceType || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields: name, serviceType, location' });
    }
    const id = generateId('vendor');
    const createdAt = new Date();
    const phone = contact?.phone || null;
    const email = contact?.email || null;
    await query(
      `INSERT INTO vendors (id, name, service_type, location, phone, email, rating, orders_completed, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
      [id, String(name).trim(), String(serviceType).trim(), String(location).trim(), phone, email, createdAt]
    );
    const vendor = { id, name, serviceType, location, contact: { phone, email }, createdAt: createdAt.toISOString(), rating: 0, ordersCompleted: 0 };
    res.status(201).json({ success: true, data: vendor, message: 'Vendor added successfully' });
  } catch (error) {
    console.error('Error adding vendor:', error);
    res.status(500).json({ success: false, message: 'Failed to add vendor' });
  }
});

// GET /api/vendors - Get all vendors
app.get('/api/vendors', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM vendors ORDER BY created_at DESC');
    const data = rows.map(r => ({
      id: r.id,
      name: r.name,
      serviceType: r.service_type,
      location: r.location,
      contact: { phone: r.phone, email: r.email },
      createdAt: new Date(r.created_at).toISOString(),
      rating: r.rating || 0,
      ordersCompleted: r.orders_completed || 0,
    }));
    res.json({ success: true, data, count: data.length });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vendors' });
  }
});

// GET /api/vendors/match?location=xyz&serviceType=abc - Match vendors (must come before /:id route)
app.get('/api/vendors/match', async (req, res) => {
  try {
    const { location = '', serviceType = '' } = req.query;
    const loc = `%${String(location).trim()}%`;
    const svc = `%${String(serviceType).trim()}%`;
    let sql = 'SELECT * FROM vendors';
    const params = [];
    const where = [];
    if (req.query.serviceType) { where.push('LOWER(service_type) LIKE LOWER(?)'); params.push(svc); }
    if (req.query.location) { where.push('LOWER(location) LIKE LOWER(?)'); params.push(loc); }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY created_at DESC';
    const rows = await query(sql, params);
    const data = rows.map(r => ({
      id: r.id,
      name: r.name,
      serviceType: r.service_type,
      location: r.location,
      contact: { phone: r.phone, email: r.email },
      createdAt: new Date(r.created_at).toISOString(),
      rating: r.rating || 0,
      ordersCompleted: r.orders_completed || 0,
    }));
    res.json({ success: true, data, count: data.length, filters: { location: req.query.location || '', serviceType: req.query.serviceType || '' } });
  } catch (error) {
    console.error('Error matching vendors:', error);
    res.status(500).json({ success: false, message: 'Failed to match vendors' });
  }
});

// GET /api/vendors/:id - Get single vendor
app.get('/api/vendors/:id', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Vendor not found' });
    const r = rows[0];
    const vendor = {
      id: r.id,
      name: r.name,
      serviceType: r.service_type,
      location: r.location,
      contact: { phone: r.phone, email: r.email },
      createdAt: new Date(r.created_at).toISOString(),
      rating: r.rating || 0,
      ordersCompleted: r.orders_completed || 0,
    };
    res.json({ success: true, data: vendor });
  } catch (error) {
    console.error('Error fetching vendor:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vendor' });
  }
});

// ============================================
// ORDER ENDPOINTS
// ============================================

// POST /api/orders - Create a new booking (customer books a vendor)
app.post('/api/orders', async (req, res) => {
  try {
    const { customerId, customerName, customerEmail, customerPhone, vendorId, vendorName, eventType, location, date, budget, details } = req.body;
    if (!customerId || !customerName || !vendorId || !vendorName || !eventType || !location || !date) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const id = generateId('order');
    const createdAt = new Date();
    await query(
      `INSERT INTO orders (id, customer_name, customer_id, customer_email, customer_phone, vendor_id, vendor_name, event_type, location, date, budget, details, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [id, customerName, customerId, customerEmail || null, customerPhone || null, vendorId, vendorName, eventType, location, date, budget || '', details || '', createdAt]
    );
    res.status(201).json({ success: true, data: { id, customerId, customerName, customerEmail, customerPhone, vendorId, vendorName, eventType, location, eventDate: date, budget: budget || '', details: details || '', status: 'pending', createdAt: createdAt.toISOString() } });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
});

// GET /api/orders - Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM orders ORDER BY created_at DESC');
    const data = rows.map(r => ({
      id: r.id,
      customerId: r.customer_id || null,
      customerName: r.customer_name,
      customerEmail: r.customer_email || null,
      customerPhone: r.customer_phone || null,
      vendorId: r.vendor_id || null,
      vendorName: r.vendor_name || null,
      vendorEmail: r.vendor_email || null,
      vendorPhone: r.vendor_phone || null,
      eventType: r.event_type,
      location: r.location,
      eventDate: r.date,
      budget: r.budget || '',
      details: r.details || '',
      status: r.status,
      reviewRating: r.review_rating || null,
      reviewComment: r.review_comment || null,
      createdAt: new Date(r.created_at).toISOString(),
    }));
    res.json({ success: true, data, count: data.length });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// GET /api/vendor/orders - Get all bookings for a vendor
app.get('/api/vendor/orders', async (req, res) => {
  try {
    const { vendorId, vendorName, vendorEmail } = req.query;
    if (!vendorId && !vendorName && !vendorEmail) {
      return res.status(400).json({ success: false, message: 'Missing vendor identity' });
    }
    const conditions = [];
    const params = [];
    if (vendorId) { conditions.push('vendor_id = ?'); params.push(vendorId); }
    if (vendorName) { conditions.push('LOWER(TRIM(vendor_name)) = LOWER(TRIM(?))'); params.push(vendorName); }
    if (vendorEmail) { conditions.push('vendor_id IN (SELECT id FROM vendors WHERE LOWER(TRIM(email)) = LOWER(TRIM(?)))'); params.push(vendorEmail); }
    const where = conditions.join(' OR ');
    const rows = await query(`SELECT * FROM orders WHERE (${where}) ORDER BY created_at DESC`, params);
    const data = rows.map(r => ({
      id: r.id,
      customerId: r.customer_id || null,
      customerName: r.customer_name,
      customerEmail: r.customer_email || null,
      customerPhone: r.customer_phone || null,
      vendorId: r.vendor_id || null,
      vendorName: r.vendor_name || null,
      vendorEmail: r.vendor_email || null,
      vendorPhone: r.vendor_phone || null,
      eventType: r.event_type,
      location: r.location,
      eventDate: r.date,
      budget: r.budget || '',
      details: r.details || '',
      status: r.status,
      reviewRating: r.review_rating || null,
      reviewComment: r.review_comment || null,
      createdAt: new Date(r.created_at).toISOString(),
    }));
    res.json({ success: true, data, count: data.length });
  } catch (error) {
    console.error('Error fetching vendor orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vendor orders' });
  }
});

// POST /api/vendor/orders/accept - Vendor accepts a booking
app.post('/api/vendor/orders/accept', async (req, res) => {
  try {
    const { orderId, vendorId, vendorName, vendorEmail, vendorPhone } = req.body;
    if (!orderId || (!vendorId && !vendorName && !vendorEmail)) {
      return res.status(400).json({ success: false, message: 'Missing orderId and vendor identity' });
    }
    
    // First get vendor details if we have vendorId
    let finalVendorEmail = vendorEmail;
    let finalVendorPhone = vendorPhone;
    if (vendorId) {
      const vendors = await query('SELECT email, phone FROM vendors WHERE id = ?', [vendorId]);
      if (vendors.length > 0) {
        finalVendorEmail = finalVendorEmail || vendors[0].email;
        finalVendorPhone = finalVendorPhone || vendors[0].phone;
      }
    }
    
    // Update order status and vendor contact
    await query(
      'UPDATE orders SET status = "confirmed", vendor_email = ?, vendor_phone = ? WHERE id = ? AND (vendor_id = ? OR LOWER(TRIM(vendor_name)) = LOWER(TRIM(?)) OR vendor_id IN (SELECT id FROM vendors WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))))',
      [finalVendorEmail, finalVendorPhone, orderId, vendorId || null, vendorName || null, vendorEmail || null]
    );
    
    // Return updated order
    const updated = await query('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (updated.length > 0) {
      const r = updated[0];
      res.json({ 
        success: true, 
        message: 'Booking accepted',
        data: {
          id: r.id,
          vendorEmail: r.vendor_email,
          vendorPhone: r.vendor_phone,
          status: r.status
        }
      });
    } else {
      res.json({ success: true, message: 'Booking accepted' });
    }
  } catch (error) {
    console.error('Error accepting booking:', error);
    res.status(500).json({ success: false, message: 'Failed to accept booking' });
  }
});

// POST /api/vendor/orders/complete - Vendor marks booking as completed
app.post('/api/vendor/orders/complete', async (req, res) => {
  try {
    const { orderId, vendorId, vendorName, vendorEmail } = req.body;
    if (!orderId || (!vendorId && !vendorName && !vendorEmail)) {
      return res.status(400).json({ success: false, message: 'Missing orderId and vendor identity' });
    }
    await query(
      'UPDATE orders SET status = "completed" WHERE id = ? AND (vendor_id = ? OR LOWER(TRIM(vendor_name)) = LOWER(TRIM(?)) OR vendor_id IN (SELECT id FROM vendors WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))))',
      [orderId, vendorId || null, vendorName || null, vendorEmail || null]
    );
    const rows = await query('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.json({ success: true, data: rows[0] || null, message: 'Booking marked as completed' });
  } catch (error) {
    console.error('Error completing booking:', error);
    res.status(500).json({ success: false, message: 'Failed to complete booking' });
  }
});

// POST /api/orders/review - Customer submits a review for a completed order
app.post('/api/orders/review', async (req, res) => {
  try {
    const { orderId, customerId, rating, comment } = req.body;
    if (!orderId || !customerId || !rating) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    await query('UPDATE orders SET review_rating = ?, review_comment = ? WHERE id = ? AND customer_id = ?', [rating, comment || null, orderId, customerId]);
    const rows = await query('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.json({ success: true, data: rows[0] || null, message: 'Review submitted' });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ success: false, message: 'Failed to submit review' });
  }
});

// ============================================
// HEALTH CHECK & ROOT
// ============================================

// GET / - Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Festly API Server',
    version: '1.0.0',
    endpoints: {
      vendors: {
        'POST /api/vendors': 'Add new vendor',
        'GET /api/vendors': 'Get all vendors',
        'GET /api/vendors/:id': 'Get single vendor',
        'GET /api/vendors/match': 'Match vendors by location/serviceType'
      },
      orders: {
        'POST /api/orders': 'Create customer order',
        'GET /api/orders': 'Get all orders'
      }
    },
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// GET /api - API info
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Festly API v1.0.0',
    status: 'operational',
    endpoints: [
      'POST /api/vendors',
      'GET /api/vendors',
      'GET /api/vendors/:id',
      'GET /api/vendors/match',
      'POST /api/orders',
      'GET /api/orders',
      'GET /api/vendor/orders?vendorId={id}',
      'POST /api/vendor/orders/accept',
      'GET /api/users?role={vendor|customer}'
    ]
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// Start server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Festly API Server running on port ${PORT}`);
      console.log(`📍 Local: http://localhost:${PORT}`);
      console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to ensure database schema:', err.message);
    process.exit(1);
  });
