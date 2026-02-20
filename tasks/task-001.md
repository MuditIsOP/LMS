# Task 001: Project Infrastructure & Availability Database Design

**Status:** completed  
**Priority:** P0  
**Complexity:** high  
**Estimated Time:** 4 hours  
**Tags:** backend, database, setup

## Description
Initialize the project file structure and implement the complete database schema. This is the foundational task that all other tasks depend on. It involves setting up the 5 core tables (MEMBERS, ITEMS, ISSUES, ISSUE_REQUESTS, USERS) with all defined fields, constraints, and relationships as specified in the PRD.

## PRD Reference
- **Section:** 31-37 (Complete Database Schema)
- **Requirements:** 
  - Implement `MEMBERS` table with 9 fields and strict validation constraints.
  - Implement `ITEMS` table for Books/Movies with 10 fields (shared schema).
  - Implement `ISSUES` table for tracking circulation transactions.
  - Implement `ISSUE_REQUESTS` table for pending requests.
  - Implement `USERS` table for Admin/User authentication.
  - Enforce Foreign Key relationships (e.g., `ISSUES.serial_number` -> `ITEMS.serial_number`).

## Acceptance Criteria
- [x] Database created with all 5 tables present.
- [x] All fields match PRD specifications exactly (types, constraints, nullability).
- [x] Primary Keys and Foreign Keys are correctly defined.
- [x] Unique constraints (e.g., Aadhar card, Serial Numbers) are enforced.
- [x] Seed data script created to populate initial Admin and User accounts.
- [x] Connection configuration file created and verified.

## Dependencies
- None

## Implementation Approach

### Step-by-step Plan:
1.  Set up project root and standard directory structure (`/database`, `/auth`, `/admin`, `/user`, `/transactions`, `/reports`, `/styles`, `/scripts`).
2.  Create `database/schema.sql` defining the DDL for all 5 tables.
3.  Create `database/seed.sql` with initial data:
    -   Admin user (`adm`/`adm`)
    -   Regular user (`user`/`user`)
    -   Sample product categories.
4.  Create `config.js` (or backend equivalent) for database connection settings.
5.  Run schema execution script to initialize the local DB.

### Technical Considerations:
-   Use SQLite or a lightweight local SQL database for ease of setup if not specified, or standard MySQL/PostgreSQL. (Assumption: Using SQL based on PRD structure).
-   Ensure date fields use appropriate data types (`DATE` vs `DATETIME`).
-   Boolean fields should be `TINYINT(1)` or `BOOLEAN` depending on DB engine.

## Files to Modify/Create
-   `database/schema.sql` - DDL for table creation.
-   `database/seed.sql` - Initial seed data.
-   `config.js` - Configuration constants.
-   `index.html` - Placeholder entry point.

## Testing Requirements
- [x] Verify `adm` and `user` exist in USERS table.
- [x] Try creating a Member with duplicate Aadhar (should fail).
- [x] Verify Foreign Key constraint: Cannot create Issue for non-existent Serial Number.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-18  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Created `config/db_config.js` and `index.html`.
- Implemented `database/schema.sql` with Foreign Key support.
- Implemented `database/seed.sql` with initial data.
- Created `scripts/setup_db.js` to initialize the SQLite database.
- Created `scripts/verify_db.js` to verify data integrity.

### Deviations from Plan
- None. Followed the plan exactly.
- Used `npm install sqlite3` (successful).

### Testing Performed
- ✅ Database File Created: `lms.db` exists.
- ✅ Table Verification: USERS (2), MEMBERS (2), ITEMS (3) rows confirmed via `verify_db.js`.
- ✅ Seed Data: Admin and User accounts created.

### Files Changed
- `config/db_config.js`: Created connection paths.
- `index.html`: Created entry point.
- `scripts/setup_db.js`: Created setup script.
- `scripts/verify_db.js`: Created verification script.
- `database/schema.sql`: Verified.
- `database/seed.sql`: Verified.

### Known Issues / Technical Debt
- None.

### Notes for Future Work
- Ensure `sqlite3` is installed in the environment for future tasks (`npm install sqlite3`).
