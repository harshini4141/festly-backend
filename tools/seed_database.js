import { initDb, query } from '../db.js';
import bcryptjs from 'bcryptjs';

async function seedDatabase() {
  console.log('🌱 Starting Database Seed...\n');
  
  try {
    await initDb();
    console.log('✅ Database connected\n');

    // 1. SEED USERS
    console.log('👥 Seeding Users...');
    const userPassword = await bcryptjs.hash('password123', 10);
    const users = [
      {
        id: 'user_customer_1',
        name: 'John Doe',
        email: 'john@example.com',
        password_hash: userPassword,
        role: 'customer',
        phone: '+1-555-0101',
        address: '123 Main St, New York, NY',
        created_at: new Date('2025-01-01')
      },
      {
        id: 'user_customer_2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        password_hash: userPassword,
        role: 'customer',
        phone: '+1-555-0102',
        address: '456 Oak Ave, Los Angeles, CA',
        created_at: new Date('2025-01-05')
      },
      {
        id: 'user_vendor_1',
        name: 'Mike Johnson',
        email: 'mike@example.com',
        password_hash: userPassword,
        role: 'vendor',
        phone: '+1-555-0103',
        address: '789 Pine Rd, Chicago, IL',
        created_at: new Date('2025-01-10')
      },
      {
        id: 'user_vendor_2',
        name: 'Sarah Williams',
        email: 'sarah@example.com',
        password_hash: userPassword,
        role: 'vendor',
        phone: '+1-555-0104',
        address: '321 Elm St, Houston, TX',
        created_at: new Date('2025-01-15')
      }
    ];

    for (const user of users) {
      try {
        const existing = await query('SELECT id FROM users WHERE email = ?', [user.email]);
        if (existing.length === 0) {
          await query(
            'INSERT INTO users (id, name, email, password_hash, role, phone, address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [user.id, user.name, user.email, user.password_hash, user.role, user.phone, user.address, user.created_at]
          );
          console.log(`   ✅ Created user: ${user.email} (${user.role})`);
        } else {
          console.log(`   ⏭️  User already exists: ${user.email}`);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating ${user.email}: ${err.message}`);
      }
    }

    // 2. SEED CUSTOMERS
    console.log('\n🛒 Seeding Customers...');
    const customers = [
      {
        id: 'cust_001',
        name: 'Alice Brown',
        email: 'alice@example.com',
        phone: '+1-555-0201',
        address: '111 Maple Dr, Boston, MA',
        created_at: new Date('2025-02-01')
      },
      {
        id: 'cust_002',
        name: 'Bob Wilson',
        email: 'bob@example.com',
        phone: '+1-555-0202',
        address: '222 Cedar Ln, Seattle, WA',
        created_at: new Date('2025-02-05')
      },
      {
        id: 'cust_003',
        name: 'Carol Martinez',
        email: 'carol@example.com',
        phone: '+1-555-0203',
        address: '333 Birch Blvd, Miami, FL',
        created_at: new Date('2025-02-10')
      }
    ];

    for (const customer of customers) {
      try {
        const existing = await query('SELECT id FROM customers WHERE email = ?', [customer.email]);
        if (existing.length === 0) {
          await query(
            'INSERT INTO customers (id, name, email, phone, address, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [customer.id, customer.name, customer.email, customer.phone, customer.address, customer.created_at]
          );
          console.log(`   ✅ Created customer: ${customer.name}`);
        } else {
          console.log(`   ⏭️  Customer already exists: ${customer.name}`);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating ${customer.name}: ${err.message}`);
      }
    }

    // 3. SEED VENDORS
    console.log('\n🏪 Seeding Vendors...');
    const vendors = [
      {
        id: 'vend_001',
        name: 'Elite Catering Services',
        service_type: 'Caterer',
        location: 'Mumbai',
        phone: '+91-9876543210',
        email: 'elite@catering.com',
        rating: 4.8,
        orders_completed: 156,
        created_at: new Date('2024-06-01')
      },
      {
        id: 'vend_002',
        name: 'Artistic Decorators',
        service_type: 'Decorator',
        location: 'Delhi',
        phone: '+91-9876543211',
        email: 'artistic@decor.com',
        rating: 4.6,
        orders_completed: 98,
        created_at: new Date('2024-06-15')
      },
      {
        id: 'vend_003',
        name: 'Perfect Moments Photography',
        service_type: 'Photographer',
        location: 'Bangalore',
        phone: '+91-9876543212',
        email: 'perfect@photos.com',
        rating: 4.9,
        orders_completed: 234,
        created_at: new Date('2024-07-01')
      },
      {
        id: 'vend_004',
        name: 'Sweet Dreams Bakery',
        service_type: 'Baker',
        location: 'Pune',
        phone: '+91-9876543213',
        email: 'sweet@bakery.com',
        rating: 4.7,
        orders_completed: 189,
        created_at: new Date('2024-07-15')
      },
      {
        id: 'vend_005',
        name: 'Music Masters DJ',
        service_type: 'DJ/Music',
        location: 'Chennai',
        phone: '+91-9876543214',
        email: 'music@masters.com',
        rating: 4.5,
        orders_completed: 145,
        created_at: new Date('2024-08-01')
      },
      {
        id: 'vend_006',
        name: 'Grand Events Hall',
        service_type: 'Venue',
        location: 'Hyderabad',
        phone: '+91-9876543215',
        email: 'grand@events.com',
        rating: 4.8,
        orders_completed: 78,
        created_at: new Date('2024-08-15')
      },
      {
        id: 'vend_007',
        name: 'Royal Caterers',
        service_type: 'Caterer',
        location: 'Mumbai',
        phone: '+91-9876543216',
        email: 'royal@caterers.com',
        rating: 4.4,
        orders_completed: 112,
        created_at: new Date('2024-09-01')
      },
      {
        id: 'vend_008',
        name: 'Glamour Makeup Studio',
        service_type: 'Makeup Artist',
        location: 'Delhi',
        phone: '+91-9876543217',
        email: 'glamour@makeup.com',
        rating: 4.9,
        orders_completed: 267,
        created_at: new Date('2024-09-15')
      }
    ];

    for (const vendor of vendors) {
      try {
        const existing = await query('SELECT id FROM vendors WHERE id = ?', [vendor.id]);
        if (existing.length === 0) {
          await query(
            'INSERT INTO vendors (id, name, service_type, location, phone, email, rating, orders_completed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [vendor.id, vendor.name, vendor.service_type, vendor.location, vendor.phone, vendor.email, vendor.rating, vendor.orders_completed, vendor.created_at]
          );
          console.log(`   ✅ Created vendor: ${vendor.name} (${vendor.service_type})`);
        } else {
          console.log(`   ⏭️  Vendor already exists: ${vendor.name}`);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating ${vendor.name}: ${err.message}`);
      }
    }

    // 4. SEED ORDERS
    console.log('\n📦 Seeding Orders...');
    const orders = [
      {
        id: 'ord_001',
        customer_name: 'Alice Brown',
        event_type: 'Wedding',
        location: 'Mumbai, Maharashtra',
        date: '2025-03-15',
        budget: '500000',
        details: 'Wedding reception for 500 guests. Need catering, decoration, photography, and DJ services.',
        status: 'pending',
        created_at: new Date('2025-02-01')
      },
      {
        id: 'ord_002',
        customer_name: 'Bob Wilson',
        event_type: 'Birthday Party',
        location: 'Delhi, NCR',
        date: '2025-02-20',
        budget: '100000',
        details: '50th birthday celebration for 100 guests. Need venue, catering, and entertainment.',
        status: 'confirmed',
        created_at: new Date('2025-01-25')
      },
      {
        id: 'ord_003',
        customer_name: 'Carol Martinez',
        event_type: 'Corporate Event',
        location: 'Bangalore, Karnataka',
        date: '2025-04-10',
        budget: '300000',
        details: 'Annual company party for 200 employees. Professional setup required.',
        status: 'pending',
        created_at: new Date('2025-02-05')
      },
      {
        id: 'ord_004',
        customer_name: 'John Doe',
        event_type: 'Anniversary',
        location: 'Pune, Maharashtra',
        date: '2025-03-01',
        budget: '150000',
        details: '25th wedding anniversary celebration for 75 guests.',
        status: 'confirmed',
        created_at: new Date('2025-01-20')
      },
      {
        id: 'ord_005',
        customer_name: 'Jane Smith',
        event_type: 'Engagement',
        location: 'Chennai, Tamil Nadu',
        date: '2025-02-28',
        budget: '200000',
        details: 'Engagement ceremony for 150 guests. Traditional setup needed.',
        status: 'completed',
        created_at: new Date('2025-01-15')
      }
    ];

    for (const order of orders) {
      try {
        const existing = await query('SELECT id FROM orders WHERE id = ?', [order.id]);
        if (existing.length === 0) {
          await query(
            'INSERT INTO orders (id, customer_name, event_type, location, date, budget, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [order.id, order.customer_name, order.event_type, order.location, order.date, order.budget, order.details, order.status, order.created_at]
          );
          console.log(`   ✅ Created order: ${order.id} - ${order.event_type} (${order.status})`);
        } else {
          console.log(`   ⏭️  Order already exists: ${order.id}`);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating ${order.id}: ${err.message}`);
      }
    }

    // 5. SUMMARY
    console.log('\n📊 Database Summary:');
    const userCount = await query('SELECT COUNT(*) as count FROM users');
    const customerCount = await query('SELECT COUNT(*) as count FROM customers');
    const vendorCount = await query('SELECT COUNT(*) as count FROM vendors');
    const orderCount = await query('SELECT COUNT(*) as count FROM orders');
    
    console.log(`   Users: ${userCount[0].count}`);
    console.log(`   Customers: ${customerCount[0].count}`);
    console.log(`   Vendors: ${vendorCount[0].count}`);
    console.log(`   Orders: ${orderCount[0].count}`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Email: admin@festly.com | Password: admin123 (Admin)');
    console.log('   Email: john@example.com | Password: password123 (Customer)');
    console.log('   Email: mike@example.com | Password: password123 (Vendor)');

  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    console.error('Full error:', error);
  }
  
  process.exit(0);
}

seedDatabase();
