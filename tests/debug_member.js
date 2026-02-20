const http = require('http');

const data = JSON.stringify({
    first_name: 'Debug',
    last_name: 'Member',
    contact_number: '1234567890',
    contact_address: 'Debug Address',
    aadhar_number: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
    duration_months: '12'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/members',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        console.log(`Body: ${body}`);
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
