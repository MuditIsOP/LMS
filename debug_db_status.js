const sqlite3 = require('sqlite3').verbose();
console.log('Script started...');
const db = new sqlite3.Database('./database/lms.db');

db.serialize(() => {
    console.log("--- 1. Checking Item: Inception ---");
    db.all("SELECT * FROM ITEMS WHERE title LIKE '%Inception%'", (err, rows) => {
        if (err) console.error("Error fetching item:", err);
        else console.log("Item Details:", rows);
    });

    console.log("\n--- 2. Checking Active Issues for Inception ---");
    // Get serial from item first, but let's just join or search by serial if we knew it.
    // We'll search ISSUES by joining with ITEMS for 'Inception'
    const sql = `
        SELECT i.*, m.first_name, m.last_name 
        FROM ISSUES i
        JOIN ITEMS it ON i.serial_number = it.serial_number
        JOIN MEMBERS m ON i.membership_id = m.membership_id
        WHERE it.title LIKE '%Inception%'
    `;
    db.all(sql, (err, rows) => {
        if (err) console.error("Error fetching issues:", err);
        else console.log("Issue Details:", rows);
    });
});

db.close();
