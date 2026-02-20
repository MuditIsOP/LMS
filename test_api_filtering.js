const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/lms.db');

db.serialize(() => {
    console.log("--- Testing API Filtering Logic ---");

    const status = 'Available';
    let sql = `SELECT * FROM ITEMS WHERE 1=1`;
    const params = [];

    if (status) {
        sql += ` AND status = ?`;
        params.push(status);
    }

    console.log(`Executing SQL: ${sql} with params:`, params);

    db.all(sql, params, (err, rows) => {
        if (err) console.error(err);

        // Check if Inception is in the list
        const inception = rows.find(r => r.title.includes('Inception'));
        if (inception) {
            console.log("FAIL: 'Inception' found in Available list!");
            console.log(inception);
        } else {
            console.log("PASS: 'Inception' NOT found in Available list.");
        }
    });

    // Also check verify specific item status
    db.get("SELECT serial_number, title, status FROM ITEMS WHERE title LIKE '%Inception%'", (err, row) => {
        console.log("\nCurrent Inception Status in DB:", row);
    });
});
