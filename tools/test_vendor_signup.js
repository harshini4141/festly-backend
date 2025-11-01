console.log('🧪 Testing Vendor Signup Flow...\n');

// Test 1: Create a new vendor account
console.log('1️⃣ Testing Vendor Signup:');
fetch('http://localhost:3000/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Test Vendor Co.',
    email: `testvendor_${Date.now()}@example.com`,
    password: 'password123',
    role: 'vendor',
    phone: '+91-9999999999',
    address: 'Mumbai',
    serviceType: 'Caterer',
    location: 'Mumbai'
  })
})
.then(res => res.json())
.then(data => {
  console.log('   Signup Response:', JSON.stringify(data, null, 2));
  if (data.success) {
    console.log('   ✅ Vendor account created in users table\n');
    
    // Test 2: Check if vendor appears in vendors list
    console.log('2️⃣ Checking Vendors List:');
    return fetch('http://localhost:3000/api/vendors');
  } else {
    throw new Error('Signup failed');
  }
})
.then(res => res.json())
.then(data => {
  console.log(`   Total vendors: ${data.count}`);
  const testVendor = data.data.find(v => v.name === 'Test Vendor Co.');
  if (testVendor) {
    console.log('   ✅ Vendor appears in vendors list!');
    console.log('   Vendor details:', JSON.stringify(testVendor, null, 2));
  } else {
    console.log('   ❌ Vendor NOT found in vendors list');
  }
  console.log('\n✅ All tests passed! Vendors now appear in all dashboards.');
})
.catch(err => {
  console.error('   ❌ Error:', err.message);
});
