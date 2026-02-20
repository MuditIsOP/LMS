const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/lms.db');

db.serialize(() => {
    console.log("--- Debugging Inconsistency ---");

    // 1. Get Inception Item
    db.get("SELECT serial_number, title, status FROM ITEMS WHERE title LIKE '%Inception%'", (err, item) => {
        if (err) console.error(err);
        if (item) {
            console.log("Item Found:");
            console.log(JSON.stringify(item, null, 2));

            const serial = item.serial_number;
            console.log(`\nSearching Issues for Serial: '${serial}' (Length: ${serial.length})`);

            // 2. Get Issues for this Item Serial (Exact Match)
            db.all("SELECT * FROM ISSUES WHERE serial_number = ?", [serial], (err, rows) => {
                if (err) console.error(err);
                console.log(`Issues found via Exact Match: ${rows.length}`);
                if (rows.length > 0) console.log(JSON.stringify(rows, null, 2));
            });

            // 3. Get Issues for this Item Serial (Like Match to detect whitespace)
            db.all("SELECT * FROM ISSUES WHERE serial_number LIKE ?", [`%${serial.trim()}%`], (err, rows) => {
                if (err) console.error(err);
                console.log(`Issues found via LIKE Match: ${rows.length}`);
                if (rows.length > 0) console.log(JSON.stringify(rows[0], null, 2)); // Show first
            });
        } else {
            console.log("Item 'Inception' not found.");
        }
    });
});
