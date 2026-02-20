const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const config = require('../config/db_config');

const db = new sqlite3.Database(config.DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

const schema = fs.readFileSync(config.SCHEMA_PATH, 'utf8');
const seed = fs.readFileSync(config.SEED_PATH, 'utf8');

db.serialize(() => {
    // Enable foreign keys
    db.run("PRAGMA foreign_keys = ON");

    // Execute Schema
    db.exec(schema, (err) => {
        if (err) {
            console.error("Schema creation failed:", err);
            return;
        }
        console.log("Schema created successfully.");

        // Execute Seed
        db.exec(seed, (err) => {
            if (err) {
                console.error("Seeding failed:", err);
            } else {
                console.log("Data seeded successfully.");
            }
            // Close after seeding
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('Database connection closed.');
                }
            });
        });
    });
});
