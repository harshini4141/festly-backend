import { initDb, query } from '../db.js';

async function main() {
  await initDb();
  const rows = await query(
    `SELECT vendor_id, vendor_name, LENGTH(vendor_name) as name_length, customer_name
     FROM orders 
     WHERE vendor_name LIKE '%mike%'
     ORDER BY created_at DESC`
  );
  console.log('Orders with "mike" in vendor_name:');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
