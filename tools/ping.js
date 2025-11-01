import http from 'http';

const url = process.argv[2] || 'http://localhost:3000/health';

http.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => (data += chunk));
  res.on('end', () => {
    console.log(`STATUS ${res.statusCode}`);
    console.log(data);
    process.exit(0);
  });
}).on('error', (e) => {
  console.error('PING_ERROR', e.message);
  process.exit(1);
});
