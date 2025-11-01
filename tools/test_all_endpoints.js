const BASE_URL = 'http://localhost:3000/api';

// Helper function for requests
async function request(method, path, data = null, token = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(`${BASE_URL}${path}`, options);
  const json = await response.json();
  return { status: response.status, data: json };
}

async function testBackendEndpoints() {
  console.log('🧪 Testing All Backend Endpoints\n');
  
  let testsPassed = 0;
  let testsFailed = 0;
  
  try {
    // 1. Test Health Check
    console.log('1️⃣ Testing Health Check...');
    const health = await fetch('http://localhost:3000/health');
    const healthData = await health.json();
    if (health.status === 200 && healthData.success) {
      console.log('   ✅ Health check passed');
      testsPassed++;
    } else {
      console.log('   ❌ Health check failed');
      testsFailed++;
    }
    
    // 2. Test Signup
    console.log('\n2️⃣ Testing Signup...');
    const signupRes = await request('POST', '/auth/signup', {
      name: 'Test User',
      email: `test_${Date.now()}@example.com`,
      password: 'test123',
      role: 'customer'
    });
    if (signupRes.status === 201 && signupRes.data.success) {
      console.log('   ✅ Signup successful');
      testsPassed++;
    } else {
      console.log('   ❌ Signup failed:', signupRes.data.message);
      testsFailed++;
    }
    
    // 3. Test Login
    console.log('\n3️⃣ Testing Login...');
    const loginRes = await request('POST', '/auth/login', {
      email: 'admin@festly.com',
      password: 'admin123',
      role: 'admin'
    });
    if (loginRes.status === 200 && loginRes.data.token) {
      console.log('   ✅ Login successful');
      console.log(`   Token: ${loginRes.data.token.substring(0, 30)}...`);
      testsPassed++;
      
      const token = loginRes.data.token;
      
      // 4. Test Auth Me
      console.log('\n4️⃣ Testing Auth Me...');
      const meRes = await request('GET', '/auth/me', null, token);
      if (meRes.status === 200 && meRes.data.data.email === 'admin@festly.com') {
        console.log('   ✅ Auth me successful');
        console.log(`   User: ${meRes.data.data.name} (${meRes.data.data.role})`);
        testsPassed++;
      } else {
        console.log('   ❌ Auth me failed');
        testsFailed++;
      }
    } else {
      console.log('   ❌ Login failed');
      testsFailed++;
    }
    
    // 5. Test Get Vendors
    console.log('\n5️⃣ Testing Get Vendors...');
    const vendorsRes = await request('GET', '/vendors');
    if (vendorsRes.status === 200 && Array.isArray(vendorsRes.data.data)) {
      console.log(`   ✅ Get vendors successful (${vendorsRes.data.data.length} vendors)`);
      testsPassed++;
    } else {
      console.log('   ❌ Get vendors failed');
      testsFailed++;
    }
    
    // 6. Test Vendor Match
    console.log('\n6️⃣ Testing Vendor Match...');
    const matchRes = await request('GET', '/vendors/match?serviceType=Caterer&location=Mumbai&budget=50000');
    if (matchRes.status === 200 && Array.isArray(matchRes.data.data)) {
      console.log(`   ✅ Vendor match successful (${matchRes.data.data.length} matches)`);
      testsPassed++;
    } else {
      console.log('   ❌ Vendor match failed');
      testsFailed++;
    }
    
    // 7. Test Get Orders
    console.log('\n7️⃣ Testing Get Orders...');
    const ordersRes = await request('GET', '/orders');
    if (ordersRes.status === 200 && Array.isArray(ordersRes.data.data)) {
      console.log(`   ✅ Get orders successful (${ordersRes.data.data.length} orders)`);
      testsPassed++;
    } else {
      console.log('   ❌ Get orders failed');
      testsFailed++;
    }
    
    // 8. Test Forgot Password
    console.log('\n8️⃣ Testing Forgot Password...');
    const forgotRes = await request('POST', '/auth/forgot-password', {
      email: 'admin@festly.com'
    });
    if (forgotRes.status === 200 && forgotRes.data.success) {
      console.log('   ✅ Forgot password successful');
      console.log(`   Token generated: ${forgotRes.data.devToken ? 'Yes' : 'No'}`);
      testsPassed++;
      
      // 9. Test Reset Password (if token available)
      if (forgotRes.data.devToken) {
        console.log('\n9️⃣ Testing Reset Password...');
        const resetRes = await request('POST', '/auth/reset-password', {
          token: forgotRes.data.devToken,
          newPassword: 'admin123' // Same password for testing
        });
        if (resetRes.status === 200 && resetRes.data.success) {
          console.log('   ✅ Reset password successful');
          testsPassed++;
        } else {
          console.log('   ❌ Reset password failed:', resetRes.data.message);
          testsFailed++;
        }
      }
    } else {
      console.log('   ❌ Forgot password failed');
      testsFailed++;
    }
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📊 Total Tests: ${testsPassed + testsFailed}`);
    console.log(`🎯 Success Rate: ${Math.round((testsPassed / (testsPassed + testsFailed)) * 100)}%`);
    console.log('='.repeat(50));
    
    if (testsFailed === 0) {
      console.log('\n🎉 All backend endpoints are working correctly!');
    } else {
      console.log('\n⚠️ Some tests failed. Please review the output above.');
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    console.error('Full error:', error);
  }
}

testBackendEndpoints();
