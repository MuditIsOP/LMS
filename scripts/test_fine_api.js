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

// 1. Need an Active Issue to test fine on
async function getActiveIssue() {
    const res = await request('GET', '/api/issues?status=Active');
    if (res.success && res.issues.length > 0) {
        return res.issues[0];
    }
    return null;
}

async function runTests() {
    console.log('--- Testing Fine API ---');
    try {
        let issue = await getActiveIssue();
        if (!issue) {
            console.log('⚠️ No active issues found. Cannot test Fine Calculation without an issue.');
            // Should prompt to run Issue test first, but we can try to issue one if needed.
            // For now, abort.
            return;
        }

        console.log(`\n1. Calculate Fine for Issue ${issue.issue_id} (Member: ${issue.membership_id})...`);
        const fineRes = await request('GET', `/api/fines/${issue.issue_id}`);

        if (fineRes.success) {
            console.log(`   Days Overdue: ${fineRes.days_overdue}`);
            console.log(`   Fine Amount: ₹${fineRes.fine_amount}`);

            // 2. Pay Fine & Return
            console.log(`\n2. Paying Fine & Returning Book...`);
            const payPayload = {
                fine_amount: fineRes.fine_amount,
                remarks: 'Test Return via Script'
            };

            const payRes = await request('POST', `/api/fines/${issue.issue_id}/pay`, payPayload);
            if (payRes.success) {
                console.log('✅ Return Successful.');

                // 3. Verify Issue Closed
                console.log('\n3. Verifying Issue Status...');
                // We don't have a direct GET /api/issues/:id but we can list active issues and ensure this one is GONE.
                const checkRes = await request('GET', '/api/issues?status=Active');
                const stillActive = checkRes.issues?.find(i => i.issue_id === issue.issue_id);
                if (!stillActive) {
                    console.log('✅ Issue is no longer Active (Returned).');
                } else {
                    console.log('❌ Issue still appears Active.');
                }

                // 4. Verify Item Available
                console.log('\n4. Verifying Item Status...');
                const itemRes = await request('GET', `/api/items/${issue.serial_number}`);
                if (itemRes.item.status === 'Available') {
                    console.log('✅ Item is marked Available.');
                } else {
                    console.log(`❌ Item status is ${itemRes.item.status} (Expected Available).`);
                }

            } else {
                console.log('❌ Payment Failed:', payRes.message);
            }

        } else {
            console.log('❌ Calculation Failed:', fineRes.message);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
