console.log('🧪 Testing Full Stack Login Flow...\n');

// Test backend directly
console.log('1️⃣ Testing Backend Login Endpoint:');
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@festly.com',
    password: 'admin123',
    role: 'admin'
  })
})
.then(res => {
  console.log('   Status:', res.status);
  console.log('   CORS Headers:');
  console.log('     Access-Control-Allow-Origin:', res.headers.get('access-control-allow-origin'));
  console.log('     Access-Control-Allow-Credentials:', res.headers.get('access-control-allow-credentials'));
  return res.json();
})
.then(data => {
  console.log('   Response:', JSON.stringify(data, null, 2));
  if (data.success && data.token) {
    console.log('   ✅ Backend login working!\n');
    console.log('2️⃣ Frontend should now work at: http://localhost:5173/login');
    console.log('   Try logging in with:');
    console.log('   - Email: admin@festly.com');
    console.log('   - Password: admin123');
    console.log('   - Role: Admin\n');
  }
})
.catch(err => {
  console.error('   ❌ Error:', err.message);
});
