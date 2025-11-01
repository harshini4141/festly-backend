// Test CORS with credentials
const testLoginCORS = async () => {
  console.log('🧪 Testing Login with CORS...\n');

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:5173'
      },
      credentials: 'include',
      body: JSON.stringify({
        email: 'admin@festly.com',
        password: 'admin123'
      })
    });

    console.log('Status:', response.status);
    console.log('Headers:');
    console.log('  Access-Control-Allow-Origin:', response.headers.get('access-control-allow-origin'));
    console.log('  Access-Control-Allow-Credentials:', response.headers.get('access-control-allow-credentials'));
    
    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Login successful!');
      console.log('User:', data.user?.name, `(${data.user?.email})`);
      console.log('Role:', data.user?.role);
      console.log('Token received:', data.token ? '✅ Yes' : '❌ No');
    } else {
      console.log('\n❌ Login failed:', response.statusText);
      const error = await response.text();
      console.log('Error:', error);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

testLoginCORS();
