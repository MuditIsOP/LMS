const sqlite3 = require('sqlite3').verbose();
const config = require('./config/db_config');

const db = new sqlite3.Database(config.DB_PATH, (err) => {
    if (err) return console.error(err.message);

    db.all(`SELECT username, user_type, is_active, created_at FROM USERS`, [], (err, rows) => {
        if (err) return console.error(err.message);

        console.log('\n--- SYSTEM USERS ---');
        rows.forEach(row => {
            console.log(`[${row.user_type}] ${row.username} (Active: ${row.is_active}) - Created: ${row.created_at}`);
        });
        console.log('--------------------\n');
    });
});
