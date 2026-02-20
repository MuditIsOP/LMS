const fs = require('fs');
const path = require('path');

console.log('--- Verifying Admin Dashboard Structure ---');

const dashboardPath = path.join(__dirname, '../admin/dashboard.html');
const cssPath = path.join(__dirname, '../styles/main.css');

if (fs.existsSync(dashboardPath)) {
    console.log('✅ Admin Dashboard file exists.');
    const content = fs.readFileSync(dashboardPath, 'utf8');

    // Check for critical elements
    if (content.includes('Product Details Reference')) console.log('✅ Reference Table found.');
    else console.log('❌ Reference Table MISSING.');

    if (content.includes('maintenance/members.html')) console.log('✅ Maintenance Link found.');
    else console.log('❌ Maintenance Link MISSING.');

    if (content.includes('class="module-card"')) console.log('✅ Module Cards found.');
    else console.log('❌ Module Cards MISSING.');

} else {
    console.log('❌ Admin Dashboard file MISSING.');
}

if (fs.existsSync(cssPath)) {
    console.log('✅ Main CSS file exists.');
} else {
    console.log('❌ Main CSS file MISSING.');
}
