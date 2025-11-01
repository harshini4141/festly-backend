const base = 'http://127.0.0.1:3000/api';

async function main() {
  // Test GET /vendors
  const r1 = await fetch(`${base}/vendors`);
  const j1 = await r1.json().catch(()=>({}));
  console.log('GET_VENDORS', r1.status, 'COUNT', j1.data?.length || 0);

  // Test POST /vendors
  const vendorData = { name: `TestVendor_${Date.now()}`, serviceType: 'Caterer', location: 'Mumbai', contact: { phone: '9876543210' }};
  const r2 = await fetch(`${base}/vendors`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(vendorData)});
  const j2 = await r2.json().catch(()=>({}));
  console.log('POST_VENDOR', r2.status, 'SUCCESS', j2.success);

  // Test GET /orders
  const r3 = await fetch(`${base}/orders`);
  const j3 = await r3.json().catch(()=>({}));
  console.log('GET_ORDERS', r3.status, 'COUNT', j3.data?.length || 0);

  // Test vendor match
  const r4 = await fetch(`${base}/vendors/match?serviceType=Caterer&location=Mumbai`);
  const j4 = await r4.json().catch(()=>({}));
  console.log('MATCH_VENDORS', r4.status, 'MATCHES', j4.data?.length || 0);
}

main().catch(e=>{ console.error('CRUD_TEST_ERROR', e.message); process.exit(1); });
