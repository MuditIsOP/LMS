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

// Helper to find a valid Member and Item first
async function getPrerequisites() {
    // 1. Find a Member (Get all, pick active)
    const memRes = await request('GET', '/api/members');
    let validMemberId = null;

    if (memRes.success && memRes.members && memRes.members.length > 0) {
        const activeMember = memRes.members.find(m => m.status === 'Active');
        if (activeMember) validMemberId = activeMember.membership_id;
    }

    // If no member found, create one
    if (!validMemberId) {
        console.log('   Creating new member for test...');
        const newMem = {
            name: 'Test Member',
            contact_number: '9999999999',
            email: 'test@example.com',
            aadhar_card_number: '123412341234',
            address: 'Test Addr',
            duration: '6'
        };
        const createRes = await request('POST', '/api/members', newMem);
        if (createRes.success) {
            const retryList = await request('GET', '/api/members');
            validMemberId = retryList.members[retryList.members.length - 1].membership_id;
        }
    }

    // 2. Find an Available Item
    const searchRes = await request('GET', '/api/search?q=Universe');
    let availableItem = searchRes.results?.find(i => i.status === 'Available');

    return { member: validMemberId, item: availableItem?.serial_number };
}

async function runTests() {
    console.log('--- Testing Issue Book API ---');

    try {
        const { member, item } = await getPrerequisites();

        if (!item) {
            console.log('⚠️ No available "Universe" book found. checks for "Temp"...');
            // Check if Temp exists from previous runs?
            // checking "Temp"
            const searchRes = await request('GET', '/api/search?q=Temp');
            const availableTemp = searchRes.results?.find(i => i.status === 'Available');

            if (availableTemp) {
                testIssue(member, availableTemp.serial_number);
                return;
            }

            console.log('⚠️ No available item found. Creating one...');
            // Create a temp item for testing
            const newItem = {
                title: 'Temp Issue Test ' + Date.now(),
                author_director: 'Tester',
                category: 'SC',
                type: 'B',
                procurement_date: '2026-02-19',
                cost: 100,
                quantity: 1
            };
            await request('POST', '/api/items', newItem);

            // Search it back
            const res = await request('GET', '/api/search?q=Temp');
            const created = res.results.find(r => r.title === newItem.title); // Simple match

            if (created) {
                console.log(`   Created test item: ${created.serial_number}`);
                testIssue(member, created.serial_number);
            } else {
                console.log('❌ Failed to create/find test item.');
            }
        } else {
            testIssue(member, item);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

async function testIssue(memberId, serial) {
    console.log(`\n1. Issuing ${serial} to ${memberId}...`);

    if (!memberId || !serial) {
        console.log('❌ Missing Prerequisites.');
        return;
    }

    const payload = {
        serial_number: serial,
        membership_id: memberId,
        issue_date: '2026-02-19',
        return_date: '2026-03-01', // 10 days
        remarks: 'Test Issue'
    };

    let res = await request('POST', '/api/issues', payload);

    if (res.success) {
        console.log('✅ Book Issued Successfully.');

        // Verify Status Change
        console.log('\n2. Verifying Item Status...');
        const itemRes = await request('GET', `/api/items/${serial}`);
        if (itemRes.item.status === 'Issued') {
            console.log('✅ Item status updated to "Issued".');
        } else {
            console.log(`❌ Item status incorrect: ${itemRes.item.status}`);
        }

        // 3. Try to Issue SAME book again (Should Fail)
        console.log('\n3. Attempting to issue the SAME book again...');
        const failRes = await request('POST', '/api/issues', payload);
        if (!failRes.success && failRes.message.includes('Item is currently Issued')) {
            console.log('✅ Prevented double-issue (Item not available).');
        } else if (!failRes.success) {
            // Some other error
            console.log('✅ Prevented double-issue (Message: ' + failRes.message + ')');
        } else {
            console.log('❌ Failed to block double-issue.');
        }

    } else {
        console.log('❌ Issue Failed:', res.message);
    }
}

runTests();
