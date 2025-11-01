const base = 'http://127.0.0.1:3000/api/auth';

async function main() {
  const email = `qauser_${Math.floor(Math.random()*1e6)}@example.com`;
  const password = 'Passw0rd!';
  const payload = { name: 'QA User', email, password, role: 'customer' };
  const r1 = await fetch(`${base}/signup`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  const j1 = await r1.json().catch(()=>({}));
  console.log('SIGNUP_STATUS', r1.status, 'SUCCESS', j1.success);
  const token = j1.token;
  const r2 = await fetch(`${base}/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, role: 'customer' })
  });
  const j2 = await r2.json().catch(()=>({}));
  console.log('LOGIN_STATUS', r2.status, 'SUCCESS', j2.success);
  const usedToken = token || j2.token;
  const r3 = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${usedToken}` }});
  const j3 = await r3.json().catch(()=>({}));
  console.log('ME_STATUS', r3.status, 'ROLE', j3?.data?.role);
}

main().catch(e=>{ console.error('AUTH_TEST_ERROR', e.message); process.exit(1); });
