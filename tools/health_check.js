import { initDb, query } from '../db.js';

async function checkBackendHealth() {
  console.log('🏥 Backend & Database Health Check\n');
  
  try {
    // Initialize database
    await initDb();
    console.log('✅ Database connection established\n');

    // Check all tables
    console.log('📊 Checking Tables:');
    const tables = await query('SHOW TABLES');
    console.log(`   Found ${tables.length} tables:`);
    tables.forEach(t => {
      const tableName = Object.values(t)[0];
      console.log(`   - ${tableName}`);
    });
    console.log('');

    // Check users table
    console.log('👥 Users Table:');
    const users = await query('SELECT id, email, name, role, created_at FROM users');
    console.log(`   Total users: ${users.length}`);
    users.forEach(u => {
      console.log(`   - ${u.email} (${u.role}) - ${u.name}`);
    });
    console.log('');

    // Check customers table
    console.log('🛒 Customers Table:');
    const customers = await query('SELECT COUNT(*) as count FROM customers');
    console.log(`   Total customers: ${customers[0].count}`);
    console.log('');

    // Check vendors table
    console.log('🏪 Vendors Table:');
    const vendors = await query('SELECT id, name, service_type, email, phone, location, rating FROM vendors');
    console.log(`   Total vendors: ${vendors.length}`);
    vendors.forEach(v => {
      console.log(`   - ${v.name} (${v.service_type}) - ${v.email || 'No email'} - Rating: ${v.rating}`);
    });
    console.log('');

    // Check orders table
    console.log('📦 Orders Table:');
    const orders = await query('SELECT COUNT(*) as count FROM orders');
    console.log(`   Total orders: ${orders[0].count}`);
    console.log('');

    // Check password reset tokens
    console.log('🔐 Password Reset Tokens Table:');
    const tokens = await query('SELECT id, user_id, expires_at, used, created_at FROM password_reset_tokens ORDER BY created_at DESC LIMIT 5');
    console.log(`   Total tokens: ${tokens.length} (showing last 5)`);
    tokens.forEach(t => {
      const expired = new Date(t.expires_at) < new Date();
      const status = t.used ? '✓ Used' : expired ? '✗ Expired' : '⏳ Active';
      console.log(`   - Token #${t.id} for user ${t.user_id} - ${status} - Created: ${new Date(t.created_at).toLocaleString()}`);
    });
    console.log('');

    // Test query performance
    console.log('⚡ Performance Check:');
    const start = Date.now();
    await query('SELECT COUNT(*) FROM users');
    const duration = Date.now() - start;
    console.log(`   Query time: ${duration}ms`);
    console.log('');

    // Check database indexes
    console.log('📇 Checking Indexes:');
    const indexes = await query('SHOW INDEX FROM password_reset_tokens');
    const uniqueIndexes = [...new Set(indexes.map(i => i.Key_name))];
    console.log(`   password_reset_tokens has ${uniqueIndexes.length} indexes:`);
    uniqueIndexes.forEach(idx => {
      console.log(`   - ${idx}`);
    });
    console.log('');

    console.log('🎉 All checks passed! Backend and database are healthy.');
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    console.error('Full error:', error);
  }
  
  process.exit(0);
}

checkBackendHealth();
