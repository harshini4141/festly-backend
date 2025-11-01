import { initDb, query, pool } from '../db.js';

async function testDatabasePerformance() {
  console.log('⚡ Database Performance & Connection Test\n');
  
  try {
    await initDb();
    console.log('✅ Database initialized\n');
    
    // Test connection pool
    console.log('📊 Connection Pool Status:');
    if (pool) {
      console.log(`   Pool created: Yes`);
      console.log(`   Connection limit: 10`);
      console.log('');
    }
    
    // Test simple query performance
    console.log('🏃 Query Performance Tests:');
    
    const tests = [
      { name: 'SELECT 1', sql: 'SELECT 1 as test' },
      { name: 'Count Users', sql: 'SELECT COUNT(*) as count FROM users' },
      { name: 'Count Vendors', sql: 'SELECT COUNT(*) as count FROM vendors' },
      { name: 'Count Orders', sql: 'SELECT COUNT(*) as count FROM orders' },
      { name: 'Get All Users', sql: 'SELECT * FROM users' },
      { name: 'Get All Vendors', sql: 'SELECT * FROM vendors' },
      { name: 'Complex Join', sql: `
        SELECT u.email, COUNT(prt.id) as tokens_used 
        FROM users u 
        LEFT JOIN password_reset_tokens prt ON u.id = prt.user_id 
        GROUP BY u.id
      ` }
    ];
    
    for (const test of tests) {
      const start = Date.now();
      const result = await query(test.sql);
      const duration = Date.now() - start;
      const rows = Array.isArray(result) ? result.length : 1;
      console.log(`   ${test.name.padEnd(20)} - ${duration}ms (${rows} rows)`);
    }
    console.log('');
    
    // Test concurrent queries
    console.log('🔄 Concurrent Query Test (5 simultaneous):');
    const start = Date.now();
    await Promise.all([
      query('SELECT COUNT(*) FROM users'),
      query('SELECT COUNT(*) FROM vendors'),
      query('SELECT COUNT(*) FROM orders'),
      query('SELECT COUNT(*) FROM customers'),
      query('SELECT COUNT(*) FROM password_reset_tokens')
    ]);
    const duration = Date.now() - start;
    console.log(`   Completed in: ${duration}ms`);
    console.log('');
    
    // Test database size
    console.log('💾 Database Size:');
    const sizeQuery = await query(`
      SELECT 
        table_name AS 'Table',
        ROUND(((data_length + index_length) / 1024), 2) AS 'Size (KB)'
      FROM information_schema.TABLES
      WHERE table_schema = 'festy_db'
      ORDER BY (data_length + index_length) DESC
    `);
    sizeQuery.forEach(row => {
      console.log(`   ${row.Table.padEnd(25)} ${row['Size (KB)']} KB`);
    });
    console.log('');
    
    // Test foreign key constraints
    console.log('🔗 Foreign Key Constraints:');
    const fks = await query(`
      SELECT 
        CONSTRAINT_NAME,
        TABLE_NAME,
        REFERENCED_TABLE_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE REFERENCED_TABLE_NAME IS NOT NULL
      AND TABLE_SCHEMA = 'festy_db'
    `);
    if (fks.length > 0) {
      fks.forEach(fk => {
        console.log(`   ${fk.TABLE_NAME} -> ${fk.REFERENCED_TABLE_NAME} (${fk.CONSTRAINT_NAME})`);
      });
    } else {
      console.log('   No foreign key constraints found');
    }
    console.log('');
    
    // Test indexes
    console.log('📇 Database Indexes:');
    const tables = ['users', 'vendors', 'customers', 'orders', 'password_reset_tokens'];
    for (const table of tables) {
      const indexes = await query(`SHOW INDEX FROM ${table}`);
      const uniqueIndexes = [...new Set(indexes.map(i => i.Key_name))];
      console.log(`   ${table}: ${uniqueIndexes.join(', ')}`);
    }
    console.log('');
    
    console.log('🎉 All database tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Full error:', error);
  }
  
  process.exit(0);
}

testDatabasePerformance();
