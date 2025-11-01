import { initDb, query } from '../db.js';

async function backfillVendors() {
  console.log('🛠 Backfilling vendors from users with role="vendor"...');
  try {
    await initDb();
    const vendorUsers = await query('SELECT id, name, email, phone, address, created_at FROM users WHERE role = "vendor"');
    let inserted = 0, skipped = 0;
    for (const u of vendorUsers) {
      // Check if vendor exists by email
      const existing = await query('SELECT id FROM vendors WHERE email = ?', [u.email]);
      if (existing.length > 0) {
        skipped++;
        continue;
      }
      const id = `V${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;
      const name = u.name;
      const service_type = 'Other';
      const location = u.address || 'Unknown';
      const phone = u.phone || null;
      const email = u.email || null;
      const createdAt = u.created_at || new Date();
      await query(
        `INSERT INTO vendors (id, name, service_type, location, phone, email, rating, orders_completed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
        [id, name, service_type, location, phone, email, createdAt]
      );
      inserted++;
    }
    console.log(`✅ Backfill complete. Inserted: ${inserted}, Skipped (already existed): ${skipped}`);
  } catch (e) {
    console.error('❌ Backfill failed:', e);
  } finally {
    process.exit(0);
  }
}

backfillVendors();
