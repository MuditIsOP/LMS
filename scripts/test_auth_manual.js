const http = require('http');

function postRequest(path, data) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body: body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(postData);
        req.end();
    });
}

async function runTests() {
    console.log('--- Starting Auth API Tests ---');

    // Test 1: Admin Login
    try {
        console.log('Test 1: Admin Login (adm/adm)...');
        const res1 = await postRequest('/api/login', { username: 'adm', password: 'adm' });
        if (res1.status === 200 && res1.body.success && res1.body.user.role === 'Admin') {
            console.log('✅ PASS');
        } else {
            console.log('❌ FAIL', res1);
        }
    } catch (e) { console.log('❌ FAIL (Error)', e); }

    // Test 2: User Login
    try {
        console.log('Test 2: User Login (user/user)...');
        const res2 = await postRequest('/api/login', { username: 'user', password: 'user' });
        if (res2.status === 200 && res2.body.success && res2.body.user.role === 'User') {
            console.log('✅ PASS');
        } else {
            console.log('❌ FAIL', res2);
        }
    } catch (e) { console.log('❌ FAIL (Error)', e); }

    // Test 3: Invalid Login
    try {
        console.log('Test 3: Invalid Login (wrong/pass)...');
        const res3 = await postRequest('/api/login', { username: 'wrong', password: 'pass' });
        if (res3.status === 401 && !res3.body.success) {
            console.log('✅ PASS');
        } else {
            console.log('❌ FAIL', res3);
        }
    } catch (e) { console.log('❌ FAIL (Error)', e); }

    console.log('--- Tests Completed ---');
}

runTests();
