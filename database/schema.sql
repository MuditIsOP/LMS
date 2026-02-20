-- Enable Foreign Key support
PRAGMA foreign_keys = ON;

-- 1. USERS Table (Authentication)
CREATE TABLE IF NOT EXISTS USERS (
    username VARCHAR(50) PRIMARY KEY,
    password VARCHAR(255) NOT NULL, -- In real app hash this, for demo plain text as per PRD "adm"/"user"
    user_type VARCHAR(10) NOT NULL CHECK (user_type IN ('Admin', 'User')),
    membership_id VARCHAR(20), -- Link to MEMBERS table (Optional for Admins, Required for "User" in future?)
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (membership_id) REFERENCES MEMBERS(membership_id)
);

-- 2. MEMBERS Table
CREATE TABLE IF NOT EXISTS MEMBERS (
    membership_id VARCHAR(20) PRIMARY KEY, -- Format: MEM-YYYY-XXXXX
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    contact_address TEXT NOT NULL,
    aadhar_number VARCHAR(12) UNIQUE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    amount_pending DECIMAL(10, 2) DEFAULT 0.00,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. ITEMS Table (Books & Movies)
CREATE TABLE IF NOT EXISTS ITEMS (
    serial_number VARCHAR(20) PRIMARY KEY, -- Format: CAT-TYPE-SEQ
    title VARCHAR(100) NOT NULL,
    author_director VARCHAR(100) NOT NULL,
    category VARCHAR(2) NOT NULL CHECK (category IN ('SC', 'EC', 'FC', 'CH', 'PD')),
    type VARCHAR(1) NOT NULL CHECK (type IN ('B', 'M')),
    procurement_date DATE NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Issued', 'Lost', 'Damaged', 'Withdrawn', 'Under Repair')),
    current_issue_id INTEGER DEFAULT NULL,
    total_issues INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    -- Foreign key to ISSUES added after ISSUES table creation if cyclic, but here logical flow is top-down.
    -- SQLite handles forward references in CREATE TABLE if doing one transaction, but safer to add constraints or ignore circular dependency on creation if strict.
    -- However, for simple setup, we just store the issue_id.
);

-- 4. ISSUES Table (Transactions)
CREATE TABLE IF NOT EXISTS ISSUES (
    issue_id INTEGER PRIMARY KEY AUTOINCREMENT,
    serial_number VARCHAR(20) NOT NULL,
    membership_id VARCHAR(20) NOT NULL,
    issue_date DATE NOT NULL,
    expected_return_date DATE NOT NULL,
    actual_return_date DATE,
    issue_status VARCHAR(10) NOT NULL DEFAULT 'Active' CHECK (issue_status IN ('Active', 'Returned')),
    fine_calculated DECIMAL(10, 2) DEFAULT 0.00,
    fine_paid BOOLEAN DEFAULT 0,
    fine_paid_date DATETIME,
    issued_by VARCHAR(50) NOT NULL, -- User ID
    returned_by VARCHAR(50), -- User ID
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (serial_number) REFERENCES ITEMS(serial_number),
    FOREIGN KEY (membership_id) REFERENCES MEMBERS(membership_id),
    FOREIGN KEY (issued_by) REFERENCES USERS(username),
    FOREIGN KEY (returned_by) REFERENCES USERS(username)
);

-- 5. ISSUE_REQUESTS Table (Pending Requests)
CREATE TABLE IF NOT EXISTS ISSUE_REQUESTS (
    request_id INTEGER PRIMARY KEY AUTOINCREMENT,
    membership_id VARCHAR(20) NOT NULL,
    serial_number VARCHAR(20), -- Optional if requesting specific copy, or could request by Title (implementation detail)
    book_title VARCHAR(100) NOT NULL, -- Request by title usually
    request_date DATE NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Fulfilled', 'Rejected')),
    fulfillment_date DATE,
    admin_remarks TEXT,
    FOREIGN KEY (membership_id) REFERENCES MEMBERS(membership_id)
);
