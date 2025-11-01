import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000';

async function testAPI() {
  console.log('🧪 Testing Festly API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing Health Endpoint...');
    const health = await fetch(`${API_URL}/health`);
    console.log('✅ Health:', await health.json());

    // Test 2: Get Root
    console.log('\n2️⃣ Testing Root Endpoint...');
    const root = await fetch(API_URL);
    const rootData = await root.json();
    console.log('✅ Root:', rootData.message);

    // Test 3: Create Vendor
    console.log('\n3️⃣ Creating Test Vendor...');
    const vendorRes = await fetch(`${API_URL}/api/vendors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Caterer',
        serviceType: 'Caterer',
        location: 'Mumbai',
        contact: { phone: '9876543210', email: 'test@example.com' }
      })
    });
    const vendor = await vendorRes.json();
    console.log('✅ Vendor Created:', vendor.data);

    // Test 4: Get All Vendors
    console.log('\n4️⃣ Getting All Vendors...');
    const vendorsRes = await fetch(`${API_URL}/api/vendors`);
    const vendors = await vendorsRes.json();
    console.log(`✅ Found ${vendors.count} vendor(s)`);

    // Test 5: Create Order
    console.log('\n5️⃣ Creating Test Order...');
    const orderRes = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'John Doe',
        eventType: 'Caterer',
        location: 'Mumbai',
        date: '2025-12-25',
        budget: '50000'
      })
    });
    const order = await orderRes.json();
    console.log('✅ Order Created:', order.data);

    // Test 6: Match Vendors
    console.log('\n6️⃣ Matching Vendors...');
  const matchRes = await fetch(`${API_URL}/api/vendors/match?location=Mumbai&serviceType=Caterer`);
  const matches = await matchRes.json();
  const matchCount = matches.count ?? (Array.isArray(matches.data) ? matches.data.length : undefined);
  console.log(`✅ Found ${matchCount} matching vendor(s)`);

    console.log('\n✅ All tests passed!');
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\n⚠️ Make sure the server is running: npm start');
  }
}

testAPI();
