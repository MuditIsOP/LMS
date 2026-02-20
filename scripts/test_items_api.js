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
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Body: ${body}`));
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
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Body: ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTests() {
    console.log('--- Testing Items API ---');

    console.log('\n1. Adding 2 Science Books (Bulk Create)...');
    const newItems = {
        title: 'Universe in a Nutshell',
        author_director: 'Stephen Hawking',
        category: 'SC',
        type: 'B',
        procurement_date: '2026-02-18',
        cost: 600,
        quantity: 2
    };

    try {
        const addResult = await postRequest('/api/items', newItems);

        if (addResult.success && addResult.serials && addResult.serials.length === 2) {
            console.log('✅ 2 Items Added successfully.');
            console.log('Generated Serials:', addResult.serials);

            // Verify Serial Pattern
            if (addResult.serials[0].startsWith('SC-B-') && addResult.serials[1].startsWith('SC-B-')) {
                console.log('✅ Serial Number Pattern Verified (SC-B-...)');
            } else {
                console.log('❌ Serial Pattern Mismatch.');
            }

            const itemSerial = addResult.serials[0];

            // 2. Update Status
            console.log(`\n2. Updating Status of ${itemSerial}...`);
            const updateData = {
                status: 'Damaged'
            };

            const updateResult = await putRequest(`/api/items/${itemSerial}`, updateData);

            if (updateResult.success) {
                console.log('✅ Item Status Updated successfully.');
            } else {
                console.log('❌ Failed to update item. Msg:', updateResult.message);
            }

            // 3. Try Invalid Status
            console.log(`\n3. Testing Restricted Status (Issued)...`);
            const invalidUpdate = { status: 'Issued' };
            try {
                const failResult = await putRequest(`/api/items/${itemSerial}`, invalidUpdate);
                if (!failResult.success) {
                    console.log('✅ System correctly blocked manual "Issued" status.');
                } else {
                    console.log('❌ System FAILED to block "Issued" status.');
                }
            } catch (e) {
                console.log('✅ Request rejected as expected.');
            }

        } else {
            console.log('❌ Failed to add items. Msg:', addResult.message);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
