const fs = require('fs');
const path = require('path');

console.log('--- Verifying User Dashboard Access Controls ---');

const dashboardPath = path.join(__dirname, '../user/dashboard.html');

if (fs.existsSync(dashboardPath)) {
    console.log('✅ User Dashboard file exists.');
    const content = fs.readFileSync(dashboardPath, 'utf8');

    // Check for PRESENCE of allowed modules
    if (content.includes('reports/master-books.html')) console.log('✅ Reports Link found.');
    else console.log('❌ Reports Link MISSING.');

    if (content.includes('transactions/issue.html')) console.log('✅ Transactions Link found.');
    else console.log('❌ Transactions Link MISSING.');

    // Check for ABSENCE of forbidden modules
    if (content.includes('maintenance/members.html')) console.log('❌ CRITICAL: Maintenance Link FOUND in User Dashboard!');
    else console.log('✅ Maintenance Link correctly ABSENT.');

    if (content.includes('Manage Books')) console.log('❌ CRITICAL: Maintenance Description FOUND!');
    else console.log('✅ Maintenance Description correctly ABSENT.');

    // Check for Session Guard
    if (content.includes('../scripts/session.js')) console.log('✅ Session Guard found.');
    else console.log('❌ Session Guard MISSING.');

} else {
    console.log('❌ User Dashboard file MISSING.');
}
