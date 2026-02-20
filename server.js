const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const config = require('./config/db_config');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Disable browser caching for development
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
});

app.use(express.static(path.join(__dirname, '/'))); // Serve static files from root

// Database Connection
const db = new sqlite3.Database(config.DB_PATH, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});

// --- API Routes ---

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const query = `SELECT * FROM USERS WHERE username = ? AND password = ? AND is_active = 1`;
    db.get(query, [username, password], (err, row) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Database error.' });
        }

        if (row) {
            // Login Success
            // In a real app, generate a JWT or Session ID here.
            // For this demo, we return the user info for client-side storage (as per PRD/Task simplicity, though insecure)
            // or we set a simple cookie if we were using cookie-parser.
            // Returning role is sufficient for the requirement "Session storage of user role".
            res.json({
                success: true,
                user: {
                    username: row.username,
                    role: row.user_type,
                    membership_id: row.membership_id // Return linked Member ID
                }
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }
    });
});

// Logout Endpoint (Mock - mostly handled client side by clearing token, but good to have)
app.post('/api/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully.' });
});

// --- MEMBERSHIP MANAGEMENT API ---

// Helper: Generate Next Membership ID
// Format: MEM-YYYY-XXXXX (e.g., MEM-2026-00001)
const generateMembershipId = (callback) => {
    const year = new Date().getFullYear();
    const prefix = `MEM-${year}-`;

    db.get(`SELECT membership_id FROM MEMBERS WHERE membership_id LIKE ? ORDER BY membership_id DESC LIMIT 1`, [`${prefix}%`], (err, row) => {
        if (err) {
            return callback(err, null);
        }

        let nextSeq = 1;
        if (row && row.membership_id) {
            // Extract sequence part
            const lastSeq = parseInt(row.membership_id.split('-')[2]);
            nextSeq = lastSeq + 1;
        }

        // Pad with zeros to 5 digits
        const seqString = String(nextSeq).padStart(5, '0');
        const newId = `${prefix}${seqString}`;
        callback(null, newId);
    });
};

// POST /api/members - Add New Member
app.post('/api/members', (req, res) => {
    const { first_name, last_name, contact_number, contact_address, aadhar_number, duration_months } = req.body;

    // 1. Validation
    if (!first_name || !last_name || !contact_number || !contact_address || !aadhar_number || !duration_months) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // 2. Check Duplicate Aadhar
    db.get(`SELECT membership_id FROM MEMBERS WHERE aadhar_number = ?`, [aadhar_number], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error checking duplicates.' });
        if (row) return res.status(409).json({ success: false, message: 'Member with this Aadhar Number already exists.' });

        // 3. Generate ID
        generateMembershipId((err, newId) => {
            if (err) return res.status(500).json({ success: false, message: 'Error generating Membership ID.' });

            // 4. Calculate End Date
            const startDate = new Date();
            const endDate = new Date(startDate);
            endDate.setMonth(endDate.getMonth() + parseInt(duration_months));

            // Format dates as YYYY-MM-DD
            const formatDate = (d) => d.toISOString().split('T')[0];

            // 5. Insert
            const query = `INSERT INTO MEMBERS (membership_id, first_name, last_name, contact_number, contact_address, aadhar_number, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`;
            const params = [newId, first_name, last_name, contact_number, contact_address, aadhar_number, formatDate(startDate), formatDate(endDate)];

            db.run(query, params, function (err) {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ success: false, message: 'Failed to create member.' });
                }
                res.json({ success: true, message: 'Member added successfully.', membership_id: newId });
            });
        });
    });
});

// GET /api/members - List All Members
app.get('/api/members', (req, res) => {
    db.all(`SELECT * FROM MEMBERS ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        res.json({ success: true, members: rows });
    });
});

// GET /api/members/:id - Get Member Details
app.get('/api/members/:id', (req, res) => {
    const { id } = req.params;
    db.get(`SELECT * FROM MEMBERS WHERE membership_id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        if (row) {
            res.json({ success: true, member: row });
        } else {
            res.status(404).json({ success: false, message: 'Member not found.' });
        }
    });
});

// PUT /api/members/:id - Update Member (Extend/Cancel)
app.put('/api/members/:id', (req, res) => {
    const { id } = req.params;
    const { action, extension_months } = req.body; // action: 'extend' or 'cancel'

    if (action === 'cancel') {
        db.run(`UPDATE MEMBERS SET status = 'Inactive' WHERE membership_id = ?`, [id], function (err) {
            if (err) return res.status(500).json({ success: false, message: 'Database error.' });
            res.json({ success: true, message: 'Membership cancelled successfully.' });
        });
    } else if (action === 'extend') {
        if (!extension_months) return res.status(400).json({ success: false, message: 'Extension duration required.' });

        // Fetch current end date first
        db.get(`SELECT end_date FROM MEMBERS WHERE membership_id = ?`, [id], (err, row) => {
            if (err || !row) return res.status(404).json({ success: false, message: 'Member not found.' });

            let currentEndDate = new Date(row.end_date);
            // If expired, start from today? Or strict extension? PRD implies extension.
            // Let's assume extending from current end date.

            // Safety: If current end date is in past, maybe extend from Today?
            // For simplicity, just add months to the stored end_date.
            currentEndDate.setMonth(currentEndDate.getMonth() + parseInt(extension_months));

            const newEndDate = currentEndDate.toISOString().split('T')[0];

            db.run(`UPDATE MEMBERS SET end_date = ?, status = 'Active' WHERE membership_id = ?`, [newEndDate, id], function (err) {
                if (err) return res.status(500).json({ success: false, message: 'Database error.' });
                res.json({ success: true, message: 'Membership extended successfully.', new_end_date: newEndDate });
            });
        });
    } else {
        res.status(400).json({ success: false, message: 'Invalid action.' });
    }
});

// --- ITEMS MANAGEMENT API (Books & Movies) ---

// Helper: Generate Next Serial Number
// Format: CAT-TYPE-SEQ (e.g., SC-B-000001)
const generateItemSerial = (category, type, callback) => {
    const prefix = `${category}-${type}-`;

    db.get(`SELECT serial_number FROM ITEMS WHERE serial_number LIKE ? ORDER BY serial_number DESC LIMIT 1`, [`${prefix}%`], (err, row) => {
        if (err) {
            return callback(err, null);
        }

        let nextSeq = 1;
        if (row && row.serial_number) {
            const parts = row.serial_number.split('-');
            const lastSeq = parseInt(parts[2]); // SC-B-000001 -> index 2
            nextSeq = lastSeq + 1;
        }

        const seqString = String(nextSeq).padStart(6, '0');
        const newSerial = `${prefix}${seqString}`;
        callback(null, newSerial, nextSeq);
    });
};

// POST /api/items - Add New Item (Bulk Support)
app.post('/api/items', (req, res) => {
    const { title, author_director, category, type, procurement_date, cost, quantity } = req.body;

    // 1. Validation
    if (!title || !author_director || !category || !type || !procurement_date || !cost || !quantity) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const qty = parseInt(quantity);
    if (qty < 1) return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });

    // 2. Generate Serials & Insert Loop
    // Since we need sequential serials, we'll do this carefully. 
    // For simplicity in this Node/SQLite setup, we find the start seq and increment.

    const prefix = `${category}-${type}-`;
    db.get(`SELECT serial_number FROM ITEMS WHERE serial_number LIKE ? ORDER BY serial_number DESC LIMIT 1`, [`${prefix}%`], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });

        let startSeq = 1;
        if (row && row.serial_number) {
            startSeq = parseInt(row.serial_number.split('-')[2]) + 1;
        }

        const stmt = db.prepare(`INSERT INTO ITEMS (serial_number, title, author_director, category, type, procurement_date, cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Available')`);

        let insertedCount = 0;
        let createdSerials = [];

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            for (let i = 0; i < qty; i++) {
                const currentSeq = startSeq + i;
                const seqString = String(currentSeq).padStart(6, '0');
                const serialNumber = `${prefix}${seqString}`;

                stmt.run([serialNumber, title, author_director, category, type, procurement_date, cost], function (err) {
                    if (err) {
                        console.error('Insert Error:', err);
                        // Convert to failure? For now just log.
                    } else {
                        insertedCount++;
                        createdSerials.push(serialNumber);
                    }
                });
            }

            db.run("COMMIT", (err) => {
                stmt.finalize();
                if (err) return res.status(500).json({ success: false, message: 'Transaction commit failed.' });

                res.json({
                    success: true,
                    message: `Successfully added ${insertedCount} items.`,
                    serials: createdSerials
                });
            });
        });
    });
});


// GET /api/items - List Items (Optional: filter by type)
app.get('/api/items', (req, res) => {
    const { type, status } = req.query;
    let sql = `SELECT * FROM ITEMS WHERE 1=1`;
    const params = [];

    if (type) {
        sql += ` AND type = ?`;
        params.push(type);
    }

    if (status) {
        sql += ` AND status = ?`;
        params.push(status);
    }

    sql += ` ORDER BY serial_number ASC`;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        res.json({ success: true, items: rows });
    });
});

// GET /api/items/:serial - Get Item Details
app.get('/api/items/:serial', (req, res) => {
    const { serial } = req.params;
    db.get(`SELECT * FROM ITEMS WHERE serial_number = ?`, [serial], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        if (row) {
            res.json({ success: true, item: row });
        } else {
            res.status(404).json({ success: false, message: 'Item not found.' });
        }
    });
});

// PUT /api/items/:serial - Update Item
app.put('/api/items/:serial', (req, res) => {
    const { serial } = req.params;
    const { status, remarks } = req.body; // Only status updates allowed roughly via this portal, other fields usually static

    // PRD Rec: "Update Status (Issued, Lost, Damaged, Withdrawn, Available)"
    // IMPORTANT: "Issued" cannot be set manually here.

    const allowedStatuses = ['Available', 'Lost', 'Damaged', 'Withdrawn', 'Under Repair'];
    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status. Note: "Issued" must be handled via Transaction module.' });
    }

    db.run(`UPDATE ITEMS SET status = ? WHERE serial_number = ?`, [status, serial], function (err) {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });

        // If 0 changes
        if (this.changes === 0) return res.status(404).json({ success: false, message: 'Item not found.' });

        res.json({ success: true, message: 'Item status updated.' });
    });
});

// --- CATALOG SEARCH API (Transactions) ---

// GET /api/search - Search for Books/Movies
app.get('/api/search', (req, res) => {
    const { q, type } = req.query; // q = search term, type = 'Book' or 'Movie' (optional)

    let sql = `SELECT 
                serial_number, 
                title, 
                author_director, 
                category, 
                type, 
                status 
               FROM ITEMS 
               WHERE status != 'Withdrawn' `;

    const params = [];

    if (type) {
        sql += ` AND type = ?`;
        params.push(type === 'Book' ? 'B' : 'M'); // Map to DB codes if needed, or use 'B'/'M' directly from frontend
    }

    if (q) {
        sql += ` AND (title LIKE ? OR author_director LIKE ? OR serial_number LIKE ?)`;
        const term = `%${q}%`;
        params.push(term, term, term);
    }

    // Grouping logic? 
    // PRD says: "Search results showing Title, Author, Serial No, Available"
    // If we have 5 copies of "Cosmos", do we show 5 rows? 
    // YES, for specific serial selection.

    sql += ` ORDER BY title ASC, serial_number ASC LIMIT 50`;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        res.json({ success: true, results: rows });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`- Login Page: http://localhost:${PORT}/auth/login.html`);
});


// --- ISSUE BOOK API (Transactions) ---

// POST /api/issue - Issue a Book/Movie
app.issueBook = function (req, res) { // Using a named function for clarity/export if needed, or just inline
};

app.post('/api/issues', (req, res) => {
    let { serial_number, membership_id, issue_date, return_date, remarks } = req.body;

    if (!serial_number || !membership_id || !issue_date || !return_date) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    serial_number = serial_number.trim();
    membership_id = membership_id.trim();

    // 1. Verify Member Existence & Status
    db.get(`SELECT status FROM MEMBERS WHERE membership_id = ?`, [membership_id], (err, member) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error (Member check).' });
        if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });
        if (member.status !== 'Active') return res.status(400).json({ success: false, message: 'Member is not Active.' });

        // 2. Verify Item Existence & Availability
        db.get(`SELECT status FROM ITEMS WHERE serial_number = ?`, [serial_number], (err, item) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error (Item check).' });
            if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });
            if (item.status !== 'Available') return res.status(400).json({ success: false, message: `Item is currently ${item.status}.` });

            // 3. Perform Transaction (Insert Issue + Update Item)
            const insertKey = `ISSUE-${Date.now()}`; // Simple unique key or let DB handle autoincrement ID if we had one. 
            // Schema says 'issue_id' is INTEGER PRIMARY KEY AUTOINCREMENT, so we don't need to generate it? 
            // Wait, schema.sql says: issue_id INTEGER PRIMARY KEY AUTOINCREMENT.

            db.serialize(() => {
                db.run("BEGIN TRANSACTION");

                const insertSql = `INSERT INTO ISSUES (serial_number, membership_id, issue_date, expected_return_date, issue_status, remarks, issued_by) VALUES (?, ?, ?, ?, 'Active', ?, 'admin')`;
                // Note: Schema uses 'serial_number', 'expected_return_date', 'issue_status'. Added 'issued_by' (hardcoded 'admin' for now or req.user if available)

                db.run(insertSql, [serial_number, membership_id, issue_date, return_date, remarks || ''], function (err) {
                    if (err) {
                        console.error("Insert Issue Error:", err);
                        db.run("ROLLBACK");
                        return res.status(500).json({ success: false, message: 'Failed to create issue record.' });
                    }

                    const updateSql = `UPDATE ITEMS SET status = 'Issued' WHERE serial_number = ?`;
                    db.run(updateSql, [serial_number], function (err) {
                        if (err) {
                            console.error("Update Item Error:", err);
                            db.run("ROLLBACK");
                            return res.status(500).json({ success: false, message: 'Failed to update item status.' });
                        }

                        db.run("COMMIT", (err) => {
                            if (err) return res.status(500).json({ success: false, message: 'Commit failed.' });
                            res.json({ success: true, message: 'Book issued successfully.' });
                        });
                    });
                });
            });
        });
    });
});

// GET /api/issues - List Issues (Optional: filter by status or member)
app.get('/api/issues', (req, res) => {
    const { status, member_id } = req.query;

    let sql = `
        SELECT 
            i.issue_id, 
            i.serial_number, 
            i.membership_id, 
            i.issue_date, 
            i.expected_return_date, 
            i.issue_status,
            b.title,
            b.author_director,
            m.first_name || ' ' || m.last_name as member_name
        FROM ISSUES i
        JOIN ITEMS b ON i.serial_number = b.serial_number
        JOIN MEMBERS m ON i.membership_id = m.membership_id
        WHERE 1=1
    `;
    const params = [];

    if (status) {
        sql += ` AND i.issue_status = ?`;
        params.push(status);
    }

    if (member_id) {
        sql += ` AND i.membership_id LIKE ?`;
        params.push(`%${member_id}%`);
    }

    if (req.query.overdue === 'true') {
        const today = new Date().toISOString().split('T')[0];
        sql += ` AND i.expected_return_date < ? AND i.issue_status = 'Active'`;
        params.push(today);
    }

    sql += ` ORDER BY i.issue_date DESC`;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        res.json({ success: true, issues: rows });
    });
});

// --- FINE & RETURN API (Transactions) ---

// GET /api/fines/:issue_id - Calculate Fine
app.get('/api/fines/:issue_id', (req, res) => {
    const { issue_id } = req.params;

    // Fetch issue details with Item and Member info
    const sql = `
        SELECT i.*, it.title, it.author_director, m.first_name, m.last_name 
        FROM ISSUES i
        JOIN ITEMS it ON i.serial_number = it.serial_number
        JOIN MEMBERS m ON i.membership_id = m.membership_id
        WHERE i.issue_id = ?
    `;

    db.get(sql, [issue_id], (err, issue) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        if (!issue) return res.status(404).json({ success: false, message: 'Issue record not found.' });

        if (issue.issue_status !== 'Active') {
            return res.json({ success: true, message: 'Book already returned.', fine: 0, is_returned: true });
        }

        const expectedDate = new Date(issue.expected_return_date);
        const today = new Date(); // Actual Return Date = Now

        let fine = 0;
        let daysOverdue = 0;

        // Calculate diff in days
        const diffTime = today - expectedDate;
        if (diffTime > 0) {
            daysOverdue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const FINE_RATE = 5; // e.g., 5 INR per day
            fine = daysOverdue * FINE_RATE;
        }

        res.json({
            success: true,
            issue: issue,
            days_overdue: daysOverdue,
            fine_amount: fine,
            return_date: today.toISOString().split('T')[0]
        });
    });
});

// POST /api/fines/:issue_id/pay - Confirm Return & Pay Fine
app.post('/api/fines/:issue_id/pay', (req, res) => {
    const { issue_id } = req.params;
    const { fine_amount, remarks } = req.body;

    // 1. Get Issue to find Serial Number
    db.get(`SELECT serial_number FROM ISSUES WHERE issue_id = ?`, [issue_id], (err, issue) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });

        const serial = issue.serial_number;
        const returnDate = new Date().toISOString().split('T')[0];

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            // 2. Update ISSUE record (Close it)
            // Note: Schema 'issue_status' -> 'Returned', 'actual_return_date', 'fine_calculated', 'fine_paid'
            // We assume if this API is called, fine is paid or waived.
            const updateIssueSql = `
                UPDATE ISSUES 
                SET issue_status = 'Returned', 
                    actual_return_date = ?, 
                    fine_calculated = ?, 
                    fine_paid = 1, 
                    fine_paid_date = CURRENT_TIMESTAMP,
                    returned_by = 'admin',
                    remarks = ?
                WHERE issue_id = ?
            `;

            db.run(updateIssueSql, [returnDate, fine_amount, remarks || 'Returned', issue_id], function (err) {
                if (err) {
                    console.error("Update Issue Error:", err);
                    db.run("ROLLBACK");
                    return res.status(500).json({ success: false, message: 'Failed to update issue.' });
                }

                // 3. Update ITEM status (Available)
                const updateItemSql = `UPDATE ITEMS SET status = 'Available' WHERE serial_number = ?`;
                db.run(updateItemSql, [serial], function (err) {
                    if (err) {
                        console.error("Update Item Error:", err);
                        db.run("ROLLBACK");
                        return res.status(500).json({ success: false, message: 'Failed to update item status.' });
                    }

                    db.run("COMMIT", (err) => {
                        if (err) return res.status(500).json({ success: false, message: 'Commit failed.' });
                        res.json({ success: true, message: 'Book returned successfully.' });
                    });
                });
            });
        });
    });
});

// --- USER MANAGEMENT API (System Users) ---


// GET /api/users - List All Users
app.get('/api/users', (req, res) => {
    db.all(`SELECT username, user_type, is_active FROM USERS`, [], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        res.json({ success: true, users: rows });
    });
});

// GET /api/users/:username - Get User Details
app.get('/api/users/:username', (req, res) => {
    const { username } = req.params;
    db.get(`SELECT username, user_type, is_active FROM USERS WHERE username = ?`, [username], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
        if (row) {
            res.json({ success: true, user: row });
        } else {
            res.status(404).json({ success: false, message: 'User not found.' });
        }
    });
});

// POST /api/users - Add New User
app.post('/api/users', (req, res) => {
    const { username, password, user_type } = req.body;

    if (!username || !password || !user_type) {
        return res.status(400).json({ success: false, message: 'Username, password, and role are required.' });
    }

    db.run(`INSERT INTO USERS (username, password, user_type, is_active) VALUES (?, ?, ?, 1)`, [username, password, user_type], function (err) {
        if (err) {
            // Check for uniqueness constraint
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ success: false, message: 'Username already exists.' });
            }
            return res.status(500).json({ success: false, message: 'Database error.' });
        }
        res.json({ success: true, message: 'User created successfully.' });
    });
});

// PUT /api/users/:username - Update User (Status/Role/Password)
app.put('/api/users/:username', (req, res) => {
    const { username } = req.params;
    const { password, user_type, is_active } = req.body;

    // Safety Check: Preventing lockout if disabling last admin
    if (is_active === false || is_active === 0) {
        // Check if this user is an admin
        db.get(`SELECT user_type FROM USERS WHERE username = ?`, [username], (err, targetUser) => {
            if (targetUser && targetUser.user_type === 'Admin') {
                // Count active admins
                db.get(`SELECT COUNT(*) as count FROM USERS WHERE user_type = 'Admin' AND is_active = 1`, (err, row) => {
                    if (row && row.count <= 1) {
                        return res.status(400).json({ success: false, message: 'Cannot disable the last Active Admin.' });
                    }
                    // Proceed
                    executeUpdate();
                });
            } else {
                executeUpdate();
            }
        });
    } else {
        executeUpdate();
    }

    function executeUpdate() {
        // Dynamic Update Query
        let fields = [];
        let params = [];

        if (password) { fields.push('password = ?'); params.push(password); }
        if (user_type) { fields.push('user_type = ?'); params.push(user_type); }
        if (is_active !== undefined) { fields.push('is_active = ?'); params.push(is_active); }

        if (fields.length === 0) return res.status(400).json({ success: false, message: 'No fields to update.' });

        params.push(username);
        const sql = `UPDATE USERS SET ${fields.join(', ')} WHERE username = ?`;

        db.run(sql, params, function (err) {
            if (err) return res.status(500).json({ success: false, message: 'Database error.' });
            if (this.changes === 0) return res.status(404).json({ success: false, message: 'User not found.' });
            res.json({ success: true, message: 'User updated successfully.' });
        });
    }
});

