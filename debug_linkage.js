const sqlite3 = require('sqlite3').verbose();
const config = require('./config/db_config');

const db = new sqlite3.Database(config.DB_PATH, (err) => {
    if (err) return console.error(err.message);

    db.all(`SELECT username, user_type, membership_id FROM USERS WHERE username='user'`, [], (err, rows) => {
        if (err) return console.error(err.message);
        console.log('User Linkage Check:', rows);
    });
});
