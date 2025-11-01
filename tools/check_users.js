import { initDb, query } from '../db.js';

async function checkUsers() {
  try {
    await initDb();
    const users = await query('SELECT id, email, name, role FROM users');
    console.log('📋 Users in database:');
    console.log(JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
  process.exit(0);
}

checkUsers();
