const http = require('http');

function request(method, path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
        };
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(body);
                    resolve({ status: res.statusCode, body: json });
                } catch (e) {
                    reject(e);
                }
            });
        });
        req.on('error', reject);
        req.end();
    });
}

// Helper to create a dummy backdated issue manually in DB if needed?
// Actually, we can just test if the API responds correctly. 
// If there are no overdue items, it returns empty list, which is valid.
// We can assume previous tests left some clean state.
// To force overdue, we might need a direct DB write helper, but let's just check API structure first.

async function runTests() {
    console.log('--- Testing Transactional Reports API ---');

    // 1. Active Issues
    console.log('\n1. GET /api/issues?status=Active');
    try {
        const res = await request('GET', '/api/issues?status=Active');
        if (res.status === 200 && res.body.success) {
            console.log(`✅ Success. Count: ${res.body.issues.length}`);
            if (res.body.issues.length > 0) {
                console.log('   Sample:', res.body.issues[0].title);
            }
        } else {
            console.log('❌ Failed:', res.body.message);
        }
    } catch (e) { console.error(e); }

    // 2. Overdue Issues
    console.log('\n2. GET /api/issues?overdue=true');
    try {
        const res = await request('GET', '/api/issues?overdue=true');
        if (res.status === 200 && res.body.success) {
            console.log(`✅ Success. Count: ${res.body.issues.length}`);
            // Note: Might be 0 if we haven't seeded overdue items.
        } else {
            console.log('❌ Failed:', res.body.message);
        }
    } catch (e) { console.error(e); }
}

runTests();
