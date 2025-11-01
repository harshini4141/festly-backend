import { initDb, query } from './db.js';

function vid() { return 'V' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function oid() { return 'O' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

async function upsertVendor(v) {
  // If exists by name+service_type+location, skip; else insert
  const rows = await query(
    'SELECT id FROM vendors WHERE name = ? AND service_type = ? AND location = ? LIMIT 1',
    [v.name, v.service_type, v.location]
  );
  if (rows.length > 0) return rows[0].id;
  const id = vid();
  await query(
    `INSERT INTO vendors (id, name, service_type, location, phone, email, rating, orders_completed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, v.name, v.service_type, v.location, v.phone || null, v.email || null, v.rating || 0, v.orders_completed || 0, new Date()]
  );
  return id;
}

async function insertOrder(o) {
  const id = oid();
  await query(
    `INSERT INTO orders (id, customer_name, event_type, location, date, budget, details, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, o.customer_name, o.event_type, o.location, o.date, o.budget || '', o.details || '', o.status || 'pending', new Date()]
  );
  return id;
}

async function seed() {
  await initDb();

  const sampleVendors = [
    { name: 'Rainbow Caterers', service_type: 'Caterer', location: 'Mumbai', phone: '9876500001', email: 'rainbow@example.com', rating: 4.5 },
    { name: 'Dream Decor', service_type: 'Decorator', location: 'Delhi', phone: '9876500002', email: 'decor@example.com', rating: 4.3 },
    { name: 'Sweet Slice', service_type: 'Baker', location: 'Bengaluru', phone: '9876500003', email: 'baker@example.com', rating: 4.7 },
    { name: 'Lens & Light', service_type: 'Photographer', location: 'Mumbai', phone: '9876500004', email: 'photo@example.com', rating: 4.6 },
    { name: 'Beat Box DJ', service_type: 'DJ/Music', location: 'Chennai', phone: '9876500005', email: 'dj@example.com', rating: 4.2 },
  ];

  const ids = [];
  for (const v of sampleVendors) {
    const id = await upsertVendor(v);
    ids.push(id);
  }

  const sampleOrders = [
    { customer_name: 'John Doe', event_type: 'Caterer', location: 'Mumbai', date: '2025-12-25', budget: '50000', status: 'pending' },
    { customer_name: 'Priya Singh', event_type: 'Decorator', location: 'Delhi', date: '2025-11-15', budget: '30000', status: 'pending' },
  ];
  for (const o of sampleOrders) {
    await insertOrder(o);
  }

  console.log(`✅ Seed complete. Vendors ensured: ${ids.length}, Orders inserted: ${sampleOrders.length}`);
}

seed().then(() => process.exit(0)).catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });
