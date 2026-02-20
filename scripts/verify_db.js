const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const config = require('../config/db_config');

const db = new sqlite3.Database(config.DB_PATH, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error(err.message);
        process.exit(1);
    }
});

db.serialize(() => {
    db.get("SELECT count(*) as count FROM USERS", (err, row) => {
        if (err) {
            console.error("Error querying USERS:", err);
        } else {
            console.log(`Users count: ${row.count}`);
        }
    });

    db.get("SELECT count(*) as count FROM MEMBERS", (err, row) => {
        if (err) {
            console.error("Error querying MEMBERS:", err);
        } else {
            console.log(`Members count: ${row.count}`);
        }
    });

    db.get("SELECT count(*) as count FROM ITEMS", (err, row) => {
        if (err) {
            console.error("Error querying ITEMS:", err);
        } else {
            console.log(`Items count: ${row.count}`);
        }
    });
});

db.close();
