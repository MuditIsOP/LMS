const http = require('http');

function request(method, path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data ? Buffer.byteLength(JSON.stringify(data)) : 0
            }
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
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTests() {
    console.log('--- Testing User Management API ---');

    console.log('\n1. Adding New Admin (admin2)...');
    try {
        const newAdmin = { username: 'admin2', password: 'password123', user_type: 'Admin' };
        let res = await request('POST', '/api/users', newAdmin);

        if (res.success) {
            console.log('✅ Admin2 created successfully.');
        } else if (res.message.includes('already exists')) {
            console.log('⚠️ Admin2 already exists (Test re-run).');
        } else {
            console.log('❌ Failed to create admin2:', res.message);
        }

        console.log('\n2. Listing Users...');
        res = await request('GET', '/api/users');
        if (res.success && res.users.length >= 2) {
            console.log(`✅ Retrieved ${res.users.length} users.`);
        } else {
            console.log('❌ Failed to list users.');
        }

        console.log('\n3. Testing "Last Admin Protection"...');
        // Try to disable 'adm' (the original admin)
        // Ensure admin2 is active first? logic depends on Active count.

        // Scenario: Disable 'admin2' first to make 'adm' the only one?
        // Or just try to disable 'adm' when 'admin2' exists -> Should succeed if count > 1.

        // Let's try to disable the newly created 'admin2'.
        res = await request('PUT', '/api/users/admin2', { is_active: false });
        if (res.success) {
            console.log('✅ Admin2 disabled successfully.');
        } else {
            console.log('❌ Failed to disable admin2:', res.message);
        }

        // Now 'adm' should be the only active admin. Try to disable 'adm'.
        console.log('   Attempting to disable the LAST active admin (adm)...');
        res = await request('PUT', '/api/users/adm', { is_active: false });
        if (!res.success && res.message.includes('Last Active Admin')) {
            console.log('✅ System CORRECTLY BLOCKED disabling the last admin.');
        } else {
            console.log('❌ System FAILED to block action. Result:', res);
        }

        // Use 'admin2' to re-enable itself? No, need another admin. 'adm' is still active.
        // Re-enable admin2 for cleanup/future tests
        await request('PUT', '/api/users/admin2', { is_active: true });
        console.log('   (Re-enabled admin2 for future tests)');

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
