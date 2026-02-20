const path = require('path');

module.exports = {
    DB_PATH: path.resolve(__dirname, '../database/lms.db'),
    SCHEMA_PATH: path.resolve(__dirname, '../database/schema.sql'),
    SEED_PATH: path.resolve(__dirname, '../database/seed.sql')
};
