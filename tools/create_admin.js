import { initDb, query } from '../db.js';
import bcryptjs from 'bcryptjs';

async function createAdminUser() {
  try {
    await initDb();
    
    // Check if admin already exists
    const existing = await query('SELECT id FROM users WHERE email = ?', ['admin@festly.com']);
    
    if (existing.length > 0) {
      console.log('✅ Admin user already exists');
      return;
    }
    
    // Create admin user
    const hashedPassword = await bcryptjs.hash('admin123', 10);
    const userId = 'admin_' + Date.now();
    
    await query(
      'INSERT INTO users (id, email, password_hash, name, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, 'admin@festly.com', hashedPassword, 'Admin User', 'admin', new Date()]
    );
    
    console.log('✅ Admin user created successfully');
    console.log('   Email: admin@festly.com');
    console.log('   Password: admin123');
    console.log('   Role: admin');
  } catch (error) {
    console.error('❌ Error:', error);
  }
  process.exit(0);
}

createAdminUser();
