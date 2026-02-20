const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const config = require('../config/db_config');

const DB_PATH = config.DB_PATH;

// 1. Delete existing DB
if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log(`Deleted old database: ${DB_PATH}`);
}

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) return console.error(err.message);
    console.log('Connected to new database.');
});

const schemaParams = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
const seedParams = fs.readFileSync(path.join(__dirname, '../database/seed.sql'), 'utf8');

db.serialize(() => {
    // 2. Apply Schema
    db.exec(schemaParams, (err) => {
        if (err) {
            console.error('Schema Error:', err);
        } else {
            console.log('Schema applied.');

            // 3. Apply Seed
            db.exec(seedParams, (err) => {
                if (err) console.error('Seed Error:', err);
                else console.log('Seed data applied.');

                db.close();
            });
        }
    });
});
