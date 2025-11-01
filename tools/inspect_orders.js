import { initDb, query } from '../db.js';

const vendorId = process.argv[2] || null;
const vendorName = process.argv[3] || null;

async function main() {
  await initDb();
  const rows = await query(
    `SELECT id, customer_name, vendor_id, vendor_name, status, date, created_at
     FROM orders
     WHERE (? IS NOT NULL AND vendor_id = ?) OR (? IS NOT NULL AND vendor_name = ?)
     ORDER BY created_at DESC`,
    [vendorId, vendorId, vendorName, vendorName]
  );
  console.log(JSON.stringify(rows, null, 2));
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
