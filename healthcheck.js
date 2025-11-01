import { initDb, query } from './db.js';

async function main() {
  try {
    await initDb();
    const rows = await query('SELECT 1 AS ok');
    console.log('DB_OK', rows[0].ok === 1 ? 'true' : 'false');

  const vendors = await query('SELECT COUNT(*) AS c FROM vendors');
  const customers = await query('SELECT COUNT(*) AS c FROM customers');
  const orders = await query('SELECT COUNT(*) AS c FROM orders');
  console.log(`VENDORS=${vendors[0].c} CUSTOMERS=${customers[0].c} ORDERS=${orders[0].c}`);
    process.exit(0);
  } catch (e) {
    console.error('DB_FAIL', e.message);
    process.exit(1);
  }
}

main();
