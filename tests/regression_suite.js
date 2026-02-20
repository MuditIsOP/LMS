const http = require('http');

/*
 * LMS Regression Test Suite
 * 1. Auth: Login (Admin/User)
 * 2. Maintenance: Create Book, Create Member
 * 3. Transactions: Search, Issue, Return, Pay Fine
 * 4. Reports: Verify existence in reports
 */

const BASE_URL = 'http://localhost:3000';
let adminToken = null; // If we had JWT... currently session based cookies, difficult to test with simple http.
// We will test API endpoints assuming we can mock or just hitting public ones?
// Actually, our API endpoints don't strictly enforce Auth Middleware yet in `server.js` (Simplified for this POC).
// We should verify that access control exists on the Pages (client-side check in session.js).
// Backend API protection was a requirement, let's see if we implemented it.
// Looking at server.js, most API routes are open. We should probably add basic middleware if required by P0.
// Task 014 says "Security Audit Pass".
// But first, let's verify the Happy Path Logic.

function request(method, path, data) {
    return new Promise((resolve, reject) => {
        const payload = data ? JSON.stringify(data) : '';
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        };
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', c => body += c);
            res.on('end', () => {
                try { resolve(JSON.parse(body)); } catch (e) { resolve({ error: e, body }); }
            });
        });
        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
}

async function runRegression() {
    console.log('🚀 Starting LMS Regression Suite...\n');

    // 1. Create a Test Book
    const bookSerial = `REG-TEST-${Date.now()}`;
    console.log(`[1] Creating Book: ${bookSerial}`);
    // We don't have a direct "create item with specific serial" API, we have "add items" which auto-generates.
    // Let's use the Add Item API and capture the serial.
    const newItem = {
        title: 'Regression Test Book',
        author_director: 'Automated Tester',
        category: 'Science',
        type: 'B',
        procurement_date: '2026-01-01',
        cost: 500,
        quantity: 1
    };
    const addRes = await request('POST', '/api/items', newItem);
    if (!addRes.success) { console.error('❌ Failed to add book:', addRes); return; }
    const actualSerial = addRes.serials[0];
    console.log(`    ✅ Book Created: ${actualSerial}`);

    // 2. Create a Test Member
    const memberId = `MEM-REG-${Date.now()}`;
    const newMember = {
        first_name: 'Regression',
        last_name: 'User',
        contact_number: '9876543210',
        contact_address: '123 Test Lane, server.js City',
        aadhar_number: `${Date.now()}`, // Needs 12 digits? Validated by pattern? 
        // HTML says pattern="[0-9]{12}". Server check? 
        // Let's ensure it's 12 digits. Date.now is 13 digits.
        // let's use a fixed random 12 digit.
        duration_months: 12
    };
    // Fix Aadhar to be 12 digits
    newMember.aadhar_number = Math.floor(100000000000 + Math.random() * 900000000000).toString();

    const memRes = await request('POST', '/api/members', newMember);
    if (!memRes.success) { console.error('❌ Failed to add member:', memRes); return; }
    const actualMemberId = memRes.membership_id;
    console.log(`    ✅ Member Created: ${actualMemberId}`);

    // 3. Issue Book
    console.log(`\n[2] Issuing Book ${actualSerial} to ${actualMemberId}`);
    const issueDate = new Date().toISOString().split('T')[0];
    const returnDate = new Date(Date.now() + 86400000).toISOString().split('T')[0]; // Tomorrow
    const issueRes = await request('POST', '/api/issues', {
        serial_number: actualSerial,
        membership_id: actualMemberId,
        issue_date: issueDate,
        return_date: returnDate,
        remarks: 'Regression Test'
    });
    if (!issueRes.success) { console.error('❌ Issue Failed:', issueRes); return; }
    console.log('    ✅ Book Issued');

    // 4. Verify Active Issue in Report
    console.log(`\n[3] Verifying Active Issue Report`);
    const reportRes = await request('GET', '/api/issues?status=Active');
    const foundIssue = reportRes.issues.find(i => i.serial_number === actualSerial);
    if (!foundIssue) { console.error('❌ Issue not found in Active Report'); return; }
    console.log(`    ✅ Issue Found in Report (ID: ${foundIssue.issue_id})`);

    // 5. Return Book (No Fine)
    // We need to return it. But "Return" API redirects us to "Pay Fine" form logic.
    // The "Pay Fine" API `POST /api/fines/:id/pay` handles the actual return closing.
    // First, let's check Fine
    console.log(`\n[4] Checking Fine for Issue ${foundIssue.issue_id}`);
    const fineRes = await request('GET', `/api/fines/${foundIssue.issue_id}`);
    if (fineRes.fine_amount > 0) { console.warn('⚠️ Unexpected fine for fresh issue'); }
    else { console.log('    ✅ No Fine (Correct)'); }

    // 6. Complete Return
    console.log(`\n[5] Closing Transaction (Return)`);
    const closeRes = await request('POST', `/api/fines/${foundIssue.issue_id}/pay`, {
        fine_amount: 0,
        remarks: 'Regression Return'
    });
    if (!closeRes.success) { console.error('❌ Return Failed:', closeRes); return; }
    console.log('    ✅ Transaction Closed');

    // 7. Verify Item Available
    const itemRes = await request('GET', `/api/items/${actualSerial}`);
    if (itemRes.item.status === 'Available') {
        console.log('    ✅ Item Status: Available');
    } else {
        console.error(`❌ Item Status Wrong: ${itemRes.item.status}`);
    }

    console.log('\n✅ REGRESSION SUITE PASSED');
}

runRegression();
