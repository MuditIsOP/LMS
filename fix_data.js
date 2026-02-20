const sqlite3 = require('sqlite3').verbose();
console.log('Fix Data Script started...');
const db = new sqlite3.Database('./database/lms.db');

db.serialize(() => {
    console.log("--- Fixing Inconsistent Item Statuses ---");

    // Find items that are 'Available' but have an 'Active' issue
    const sql = `
        SELECT i.serial_number, i.title 
        FROM ITEMS i
        JOIN ISSUES iss ON i.serial_number = iss.serial_number
        WHERE i.status = 'Available' AND iss.issue_status = 'Active'
    `;

    db.all(sql, (err, rows) => {
        if (err) {
            console.error("Error checking consistency:", err);
            return;
        }

        console.log(`Found ${rows.length} inconsistent items.`);

        if (rows.length > 0) {
            rows.forEach(row => {
                console.log(`Fixing: ${row.title} (${row.serial_number})`);
                db.run(`UPDATE ITEMS SET status = 'Issued' WHERE serial_number = ?`, [row.serial_number], (err) => {
                    if (err) console.error(`Failed to fix ${row.serial_number}:`, err);
                    else console.log(`Fixed ${row.serial_number}`);
                });
            });
        }
    });
});
