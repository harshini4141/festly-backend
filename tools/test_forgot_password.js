const BASE_URL = 'http://localhost:3000/api';

// Helper function for POST requests
async function post(url, data) {
  const response = await fetch(`${BASE_URL}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  const json = await response.json();
  
  if (!response.ok) {
    const error = new Error(json.message || 'Request failed');
    error.response = { data: json, status: response.status };
    throw error;
  }
  
  return { data: json };
}

async function testForgotPasswordFlow() {
  console.log('🧪 Testing Forgot Password Flow\n');

  try {
    // Step 1: Request password reset
    console.log('1️⃣ Requesting password reset for admin@festly.com...');
    const forgotRes = await post('/auth/forgot-password', {
      email: 'admin@festly.com'
    });

    if (forgotRes.data.success) {
      console.log('✅ Password reset requested successfully');
      console.log(`   Token: ${forgotRes.data.devToken?.substring(0, 50)}...`);
      console.log(`   Reset URL: ${forgotRes.data.devResetUrl}\n`);

      const resetToken = forgotRes.data.devToken;

      // Step 2: Reset password with token
      console.log('2️⃣ Resetting password with token...');
      const resetRes = await post('/auth/reset-password', {
        token: resetToken,
        newPassword: 'newpass123'
      });

      if (resetRes.data.success) {
        console.log('✅ Password reset successful\n');

        // Step 3: Login with new password
        console.log('3️⃣ Testing login with new password...');
        const loginRes = await post('/auth/login', {
          email: 'admin@festly.com',
          password: 'newpass123',
          role: 'admin'
        });

        if (loginRes.data.success) {
          console.log('✅ Login successful with new password');
          console.log(`   User: ${loginRes.data.data.name} (${loginRes.data.data.role})\n`);

          // Step 4: Try to use the same token again (should fail)
          console.log('4️⃣ Testing token reuse (should fail)...');
          try {
            await post('/auth/reset-password', {
              token: resetToken,
              newPassword: 'anotherpass'
            });
            console.log('❌ Token reuse should have failed but didn\'t\n');
          } catch (err) {
            if (err.response?.status === 400 || err.response?.status === 401) {
              console.log('✅ Token reuse correctly rejected');
              console.log(`   Message: ${err.response.data.message}\n`);
            } else {
              throw err;
            }
          }

          // Step 5: Reset password back to original
          console.log('5️⃣ Resetting password back to admin123...');
          const forgotRes2 = await post('/auth/forgot-password', {
            email: 'admin@festly.com'
          });
          const resetToken2 = forgotRes2.data.devToken;

          await post('/auth/reset-password', {
            token: resetToken2,
            newPassword: 'admin123'
          });
          console.log('✅ Password restored to admin123\n');

          console.log('🎉 All tests passed! Forgot password flow working correctly.');
        } else {
          console.log('❌ Login failed with new password');
        }
      } else {
        console.log('❌ Password reset failed');
      }
    } else {
      console.log('❌ Password reset request failed');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    console.error('Full error:', error);
  }
}

testForgotPasswordFlow();
