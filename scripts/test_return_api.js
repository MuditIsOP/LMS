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
                console.log(`[${method} ${path}] Status: ${res.statusCode}`);
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Body: ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

async function runTests() {
    console.log('--- Testing Return Book API ---');

    console.log('\n1. Fetch All Active Issues...');
    try {
        const res = await request('GET', '/api/issues?status=Active');
        if (res.success) {
            console.log(`✅ Found ${res.issues.length} active issues.`);
            if (res.issues.length > 0) {
                const sample = res.issues[0];
                console.log(`   Sample: ${sample.title} (${sample.serial_number}) - Issued to ${sample.member_name}`);

                // 2. Test Filter by Member
                console.log(`\n2. Filter by Member ID (${sample.membership_id})...`);
                const filterRes = await request('GET', `/api/issues?status=Active&member_id=${sample.membership_id}`);
                if (filterRes.success && filterRes.issues.length > 0) {
                    const match = filterRes.issues.find(i => i.membership_id === sample.membership_id);
                    if (match) {
                        console.log('✅ Filter working correctly.');
                    } else {
                        console.log('❌ Filter returned unrelated results.');
                    }
                } else {
                    console.log('❌ Filter failed to find known active issue.');
                }
            } else {
                console.log('⚠️ No active issues to test filtering with (Issue a book first).');
            }
        } else {
            console.log('❌ API Error:', res.message);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
