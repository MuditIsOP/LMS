const sqlite3 = require('sqlite3').verbose();
console.log('Debug Script Started...');
const db = new sqlite3.Database('./database/lms.db');

db.serialize(() => {
    console.log("--- Checking Issues for Inception ---");

    // Find item first
    db.get("SELECT * FROM ITEMS WHERE title LIKE '%Inception%'", (err, item) => {
        if (err) console.error(err);
        if (item) {
            console.log("Item:", item);
            // Find active issue for this item
            db.all("SELECT * FROM ISSUES WHERE serial_number = ?", [item.serial_number], (err, issues) => {
                if (err) console.error(err);
                console.log("Issues:", issues);
            });
        } else {
            console.log("Item 'Inception' not found.");
        }
    });

    // List all active issues just in case
    console.log("\n--- All Active Issues ---");
    db.all("SELECT * FROM ISSUES WHERE issue_status = 'Active'", (err, rows) => {
        console.log(rows);
    });
});
