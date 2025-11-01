import { initDb, query } from '../db.js';

async function main() {
  await initDb();
  const rows = await query(
    `SELECT id, name, LENGTH(name) as name_length, email, role
     FROM users 
     WHERE email = 'nothing@gmail.com' OR name LIKE '%mike%'`
  );
  console.log('Users with mike or nothing@gmail.com:');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
