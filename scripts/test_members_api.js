const http = require('http');

function postRequest(path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(data))
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`[POST ${path}] Status: ${res.statusCode}`);
                console.log(`[POST ${path}] Body: ${body}`);
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Status: ${res.statusCode}. Body: ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
}

function putRequest(path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(data))
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`[PUT ${path}] Status: ${res.statusCode}`);
                console.log(`[PUT ${path}] Body: ${body}`);
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Status: ${res.statusCode}. Body: ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTests() {
    console.log('--- Testing Membership API ---');

    // 1. Add Member
    console.log('\n1. Adding New Member...');
    const newMember = {
        first_name: 'Test',
        last_name: 'User',
        contact_number: '1231231234',
        contact_address: '123 Test Lane',
        aadhar_number: '999988887777',
        duration_months: '12'
    };

    try {
        const addResult = await postRequest('/api/members', newMember);

        if (addResult.success && addResult.membership_id) {
            console.log('✅ Member Added successfully. ID:', addResult.membership_id);

            const memberId = addResult.membership_id;

            // 2. Extend Member
            console.log(`\n2. Extending Member ${memberId}...`);
            const updateData = {
                action: 'extend',
                extension_months: '6'
            };

            const updateResult = await putRequest(`/api/members/${memberId}`, updateData);

            if (updateResult.success) {
                console.log('✅ Member Extended successfully.');
            } else {
                console.log('❌ Failed to extend member. Msg:', updateResult.message);
            }

        } else {
            console.log('❌ Failed to add member. Msg:', addResult.message);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
