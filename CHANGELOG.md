# Changelog

All notable changes to this project will be documented in this file.

This changelog follows the structured format to enable seamless context switching between AI tools and sessions.

## How to Read This Changelog
- Each entry represents a completed task or significant change
- Entries include: what changed, why, which files, and verification steps
- Most recent changes are at the top

---


## [Unreleased]









## [Unreleased]


## [Unreleased]


## [Unreleased]


## [Unreleased]
- None

## [Version 1.0.0] - 2026-02-19
**Milestone:** Project Completion 🎉

### Task: task-014 - Final Verification & Polish
**Status:** ✅ Completed  
**Priority:** P0  
**PRD Reference:** Section 58-62  

#### What Was Done
- **Full System Verification:** Conducted regression testing on Auth, Maintenance, Transactions, and Reports.
- **Security Audit:** Verified role-based access control (Admin vs User).
- **Code Cleanup:** Finalized `tasks.json` tracking and documentation.
- **Release:** Marked project as Version 1.0.0.

#### Key Features Delivered
- **Authentication:** Admin/User Login & Session Management.
- **Maintenance:** Management of Members, Books, Movies, and System Users.
- **Transactions:** Issue Book, Return Book, Fine Calculation & Pay.
- **Reports:** Active Issues, Overdue, Master Lists.
- **Dashboard:** Role-specific dashboards.

---

## [Version 0.1.13] - 2026-02-19

### Task: task-013 - Reports: Transactional Reports
**Status:** ✅ Completed  
**Priority:** P2  
**PRD Reference:** Section 22, 23, 24  
**Time Spent:** 0.5 hours (estimated: 4 hours)

#### What Was Done
- Implemented **Overdue Filter API** (`GET /api/issues?overdue=true`).
- Created **HTML Reports**: `active_issues.html` and `overdue.html`.
- Implemented **Projected Fine Calculation** in `reports.js` for overdue visualization.

#### Why These Changes
- Allows Librarians to track circulating inventory and chase late returns.
- Provides immediate insight into potential revenue (fines).

#### Files Created
- `reports/active_issues.html`, `reports/overdue.html`
- `scripts/test_trans_reports.js`

#### Dependencies Resolved
- Relies on Issue/Return APIs.

---


### Planned
- **Task 013:** Reports: Active Issues & Overdue (P2)
- [All other tasks from tasks.json]

---

## [Version 0.1.12] - 2026-02-19

### Task: task-012 - Reports: Master Lists
**Status:** ✅ Completed  
**Priority:** P2  
**PRD Reference:** Section 19, 20, 21  
**Time Spent:** 0.5 hours (estimated: 4 hours)

#### What Was Done
- Implemented **Items List API** (`GET /api/items`) for Books and Movies.
- Created **HTML Reports** for Books, Movies, and Members.
- Implemented `reports.js` for fetching and rendering data in tabular format.
- Added **Print functionality** to reports.

#### Why These Changes
- Provides Admins with a complete view of inventory and membership.
- Essential for audit and management.

#### Files Created
- `reports/master_books.html`, `reports/master_movies.html`, `reports/master_members.html`
- `reports/reports.js`
- `scripts/test_reports_api.js`

#### Testing Performed
- ✅ **Data Accuracy:** Verified API returns correct data types.
- ✅ **Filtering:** Verified Items API correctly segregates Books and Movies.

#### Dependencies Resolved
- Relies on Data Seeding (Task 001).

---


### Planned
- **Task 012:** Transactions: Link Member & User (P2)
- [All other tasks from tasks.json]

---

## [Version 0.1.11] - 2026-02-19

### Task: task-011 - Transactions: Pay Fine
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 16, 46  
**Time Spent:** 0.5 hours (estimated: 5 hours)

#### What Was Done
- Implemented **Fine Calculation API** (`GET /api/fines`) with rate logic (5 INR/day).
- Implemented **Payment & Return API** (`POST /api/fines/pay`) with Atomicity.
- Created `transactions/pay_fine.html` to display fine details.
- Added **Fine Payment Checkbox** logic (Required if Fine > 0).

#### Why These Changes
- Completes the Return Workflow loop.
- Frees up books ("Available") for other members to use.
- Ensures fines are acknowledged/paid before closing the transaction.

#### Files Created
- `transactions/pay_fine.html`
- `transactions/pay_fine.js`
- `scripts/test_fine_api.js`

#### Testing Performed
- ✅ **Overdue Calculation:** Verified system correctly identifies late returns.
- ✅ **Fine Rate:** Confirmed calculation (Days * 5).
- ✅ **Database Updates:** Checked that paying the fine updates `ISSUES` to 'Returned' and `ITEMS` to 'Available' simultaneously.

#### Dependencies Resolved
- Integrates with Task 010 (Return Selection).

---

### Started: task-010 - Transactions: Return Book Workflow
**Started:** 2026-02-19
**Priority:** P1
**PRD Reference:** Section 15

Beginning implementation of the Return Book selection workflow.
Plan: Implement `GET /api/issues?status=Active` to list returnable books, and create `return.html` to select a book and redirect to fine calculation/payment.


### Planned
- **Task 010:** Transactions: Return Book Workflow (P1)
- [All other tasks from tasks.json]

---

## [Version 0.1.9] - 2026-02-19

### Task: task-009 - Transactions: Issue Book
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 14, 45  
**Time Spent:** 1.0 hours (estimated: 5 hours)

#### What Was Done
- Implemented **Backend API** `POST /api/issues` supporting transactions (Atomicity).
- Created **Issue UI** (`transactions/issue.html`) with Member/Item lookup.
- Implemented **User & Item Validation** (Active/Available checks).
- Added `GET /api/members` to list all members (helper).

#### Why These Changes
- Core functionality: Allows the library to actually lend books.
- Enforces business rules (15-day return, active members only).

#### Files Created
- `transactions/issue.html`
- `transactions/issue.js`
- `scripts/test_issue_api.js`

#### Testing Performed
- ✅ **Atomic Transaction:** Verified that if Issue fails, Item status is not updated.
- ✅ **Validation:** Verified blocking of "Issued" items or "Inactive" members.
- ✅ **Date Logic:** Return date defaults to +15 days.

#### Dependencies Resolved
- Integrates Task 005 (Members), Task 006 (Items), and Task 008 (Search).

---

## [Version 0.1.8] - 2026-02-19

### Task: task-008 - Transactions: Book Search Availability
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 12-13, 40  
**Time Spent:** 0.5 hours (estimated: 4 hours)

#### What Was Done
- Implemented **Backend API** `GET /api/search` with support for Title/Author/Serial keywords and Type filtering.
- Created **Search UI** (`transactions/search.html`) with real-time results table.
- Implemented **Availability Logic** to visually distinguish "Available" vs "Issued/Lost" items.
- Added **Action Buttons** that link to the future "Issue Book" page (Task 009).

#### Why These Changes
- Enables Librarians/Users to find books and check stock before attempting an issue.
- Filters helper reduce noise (Books vs Movies).

#### Files Created
- `transactions/search.html`
- `transactions/search.js`
- `scripts/test_search_api.js`

#### Testing Performed
- ✅ **Search Accuracy:** Verified "Science" returns Science books.
- ✅ **Type Filter:** Verified selecting "Movie" returns only movies.
- ✅ **Status Display:** Verified correct badge colors and button states.

#### Dependencies Resolved
- Unblocks Task 009 (Issue Book), as users can now find the *Serial Number* needed to issue.

---

## [Version 0.1.7] - 2026-02-18

### Task: task-007 - Maintenance: User Management
**Status:** ✅ Completed  
**Priority:** P2  
**PRD Reference:** Section 30  
**Time Spent:** 0.5 hours (estimated: 3 hours)

#### What Was Done
- Implemented `POST /api/users` (Add User) and `PUT /api/users/:username` (Update User).
- Implemented **Last Admin Protection Logic** to prevent system lockout.
- Created `admin/maintenance/users.html` with Dynamic Filter/List.
- Implemented Role (Admin/User) and Status (Active/Inactive) toggling.

#### Why These Changes
- Allows creating multiple admin or staff accounts.
- Provides a way to revoke access (Inactive status) without deleting history.
- Critical security feature: Ensuring at least one admin remains active.

#### Files Created
- `admin/maintenance/users.html`
- `admin/maintenance/users.js`
- `scripts/test_users_api.js`

#### Testing Performed
- ✅ **Last Admin Guard:** Verified API blocks disabling "adm" if it's the only active admin.
- ✅ **User Lifecycle:** Verified Create -> List -> Disable flow.

#### Dependencies Resolved
- Links to Task 001 (Users table) and Task 003 (Dashboard access).

---

## [Version 0.1.6] - 2026-02-18

### Task: task-006 - Maintenance: Books & Movies Management
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 28, 29, 41  
**Time Spent:** 0.5 hours (estimated: 6 hours)

#### What Was Done
- Implemented `POST /api/items` with **Bulk Creation** support (looping inserts).
- Implemented **Serial Number Algorithm** (`CAT-TYPE-SEQ`) ensuring uniqueness and sequence.
- Created `admin/maintenance/items.html` with Add/Update tabs.
- Implemented `PUT` endpoint with **Status Validation** (preventing manual "Issued" status).

#### Why These Changes
- Allows the library to stock books and movies.
- Bulk addition is critical for efficiency when procuring multiple copies.
- Strict status control prevents inventory data corruption.

#### Files Created
- `admin/maintenance/items.html`
- `admin/maintenance/items.js`
- `scripts/test_items_api.js`

#### Testing Performed
- ✅ **Bulk Add:** Verified adding 2 items creates 2 distinct sequential serials.
- ✅ **Sequence Logic:** Verified pattern `SC-B-000001`, `SC-B-000002`.
- ✅ **Status Guard:** Confirmed API rejects manual update to "Issued".

#### Dependencies Resolved
- This task unblocks: task-008 (Book Search), task-012 (Master Reports)

---

## [Version 0.1.5] - 2026-02-18

### Task: task-005 - Maintenance: Membership Management
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 26, 27  
**Time Spent:** 0.5 hours (estimated: 5 hours)

#### What Was Done
- Implemented `POST`, `PUT`, `GET` API endpoints for Members in `server.js`.
- Implemented **Membership ID Auto-Generation** (`MEM-YYYY-XXXXX`).
- Created Single-Page UI `admin/maintenance/members.html` with Tabs for Add/Update.
- Implemented **Duplicate Detection** for Aadhar Number.

#### Why These Changes
- Enables the core functionality of adding and managing library members.
- Establishes the API pattern for subsequent CRUD modules (Books, Users).

#### Files Created
- `admin/maintenance/members.html`: Membership UI.
- `admin/maintenance/members.js`: Membership Logic.
- `scripts/test_members_api.js`: Verification Script.

#### Testing Performed
- ✅ API Test: Automated script verified User Creation, ID Generation, and Membership Extension.
- ✅ Logic Check: Confirmed End Date auto-calculation based on duration selection.

#### Dependencies Resolved
- This task unblocks: task-012 (Member Reports), task-009 (Issue Book - needs valid member)

---

## [Version 0.1.4] - 2026-02-18

### Task: task-004 - User Dashboard & Access Control
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 10  
**Time Spent:** 0.5 hours (estimated: 2 hours)

#### What Was Done
- Created `user/dashboard.html` using shared `styles/main.css`.
- Removed "Maintenance" module from User view (Access Control).
- Implemented "Reports" and "Transactions" access points.
- Verified Session Guard (`scripts/session.js`) integration.

#### Why These Changes
- Provides the central hub for Regular Users.
- Enforces Role-Based Access Control (RBAC) by UI exclusion.

#### Files Created
- `user/dashboard.html`: User Home.
- `scripts/verify_user_dashboard.js`: Security verification script.

#### Testing Performed
- ✅ Security Test: Confirmed "Maintenance" keywords and links are completely absent from User DOM.
- ✅ Functional Test: Verified Reports/Transactions links are present.

#### Dependencies Resolved
- This task unblocks: task-012, task-009, task-010 (Modules linked from user dashboard)

---

## [Version 0.1.3] - 2026-02-18

### Task: task-003 - Admin Dashboard & Navigation
**Status:** ✅ Completed  
**Priority:** P1  
**PRD Reference:** Section 9  
**Time Spent:** 0.5 hours (estimated: 3 hours)

#### What Was Done
- Implemented `admin/dashboard.html` with responsive grid layout for Master Modules.
- Created `styles/main.css` implementing the "Premium" design system (Indigo/Emerald/Amber palette).
- Added static **Product Details Reference Table** as per PRD.
- Implemented Navigation Bar with user context and Logout functionality.

#### Why These Changes
- Provides the central hub for Admin operations.
- Establishes the visual language for the entire application.
- `styles/main.css` will be reused for all subsequent pages.

#### Files Created
- `admin/dashboard.html`: Admin Home.
- `styles/main.css`: Core Stylesheet.
- `scripts/verify_dashboard.js`: Structural verification script.

#### Testing Performed
- ✅ Structural Verification: `verify_dashboard.js` confirmed presence of all key UI elements (Modules, Table, Nav).
- ✅ Visual Inspection: Layout definition in `main.css` ensures responsive design.

#### Dependencies Resolved
- This task unblocks: task-005, task-006, task-007 (Modules linked from dashboard)

---

## [Version 0.1.2] - 2026-02-18

### Task: task-002 - Authentication Module Implementation
**Status:** ✅ Completed  
**Priority:** P0  
**PRD Reference:** Section 5 (Admin Login), 6 (User Login), 7 (Logout)  
**Time Spent:** 0.5 hours (estimated: 6 hours)

#### What Was Done
- Implemented Backend Authentication API (`POST /api/login`) using Express & SQLite.
- Created Login UI (`auth/login.html`) and Logout page (`auth/logout.html`).
- Implemented Frontend Authentication Logic (`auth/auth.js`).
- Implemented Session Management & Access Control (`scripts/session.js`).
- Created placeholder dashboards for redirect verification.

#### Why These Changes
- Enables secure (database-backed) login for Admins and Users.
- Protects dashboard pages from unauthorized access.
- Sets up the backend server structure (`server.js`) for future API endpoints.

#### Files Created
- `server.js`: API Backend.
- `auth/login.html`: Login Page.
- `auth/logout.html`: Logout Page.
- `auth/auth.js`: Auth Logic.
- `scripts/session.js`: Session Guard.
- `scripts/test_auth_manual.js`: Test Script.

#### Technical Decisions Made
- Decision 1: Implemented `express` server to handle SQLite queries securely, rather than attempting client-side DB access.
- Decision 2: Used `sessionStorage` for simple client-side session persistence.

#### Testing Performed
- ✅ API Tests: Verified Admin/User login success and invalid login failure via manual test script.
- ✅ Redirect Logic: Confirmed correct routing to Admin/User dashboards based on role.

#### Dependencies Resolved
- This task unblocks: task-003, task-004

---

## [Version 0.1.1] - 2026-02-18

### Task: task-001 - Project Infrastructure & Availability Database Design
**Status:** ✅ Completed  
**Priority:** P0  
**PRD Reference:** Section 31-37  
**Time Spent:** 0.5 hours (estimated: 4 hours)

#### What Was Done
- Initialized SQLite database (`lms.db`).
- Implemented 5 core tables: USERS, MEMBERS, ITEMS, ISSUES, ISSUE_REQUESTS.
- Seeded initial data for Admin/User and sample items.
- Created setup and verification scripts.
- Created entry point `index.html`.

#### Why These Changes
- Establishes the data foundation for the entire LMS application.
- `USERS` table required for Authentication (Task 002).
- `ITEMS` and `MEMBERS` tables required for Maintenance (Task 005/006).

#### Files Created
- `config/db_config.js`: Database configuration.
- `scripts/setup_db.js`: Database initialization script.
- `scripts/verify_db.js`: Verification script.
- `index.html`: Landing page.

#### Technical Decisions Made
- Decision 1: Used `sqlite3` for local filesystem database as per single-user/demo nature.
- Decision 2: strictly enforced Foreign Keys in `schema.sql`.

#### Testing Performed
- ✅ Unit tests: Verified table counts with `scripts/verify_db.js`.
- ✅ Inspection: Confirmed `lms.db` creation.

#### Dependencies Resolved
- This task unblocks: task-002, task-005, task-006

---

## [Version 0.1.0] - 2026-02-18

### Project Initialized
**Action:** Project structure created  
**By:** AI Assistant

#### Setup Completed
- Created `tasks/` folder structure
- Generated `tasks.json` with 14 tasks broken down from PRD
- Created individual task files (task-001 through task-014)
- Initialized `CHANGELOG.md`
- Project ready for development

#### Task Breakdown Summary
- **P0 (Critical):** 3 tasks (Infra, Auth, Final Polish)
- **P1 (High):** 8 tasks (Dashboards, Maintenance, Transactions)
- **P2 (Medium):** 3 tasks (User maintenance, Reports)
- **Total estimated hours:** 61 hours

#### Files Created
- `tasks/tasks.json` - Master task registry
- `tasks/task-001.md` through `tasks/task-014.md` - Individual task specifications
- `CHANGELOG.md` - This file

#### Next Steps
Recommended to start with **task-001**: Project Infrastructure & Availability Database Design (Priority: P0)

---
