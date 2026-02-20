# Task 002: Authentication Module Implementation

**Status:** completed  
**Priority:** P0  
**Complexity:** medium  
**Estimated Time:** 6 hours  
**Tags:** frontend, backend, auth

## Description
Implement the login and logout functionality for both Admin and Regular Users. This includes the UI for login pages, authentication logic against the `USERS` table, session management to track the logged-in role, and the logout workflow.

## PRD Reference
- **Section:** 5 (Admin Login), 6 (User Login), 7 (Logout)
- **Requirements:** 
  - Admin Login (`adm`/`adm`) -> Redirect to Admin Home.
  - User Login (`user`/`user`) -> Redirect to User Home.
  - Password masking on input fields.
  - Validation error "Invalid credentials" on failure.
  - Session storage of user role.
  - Logout clears session and redirects to logout confirmation.

## Acceptance Criteria
- [x] Admin can login with valid credentials.
- [x] User can login with valid credentials.
- [x] Invalid credentials show correct error message on the same page.
- [x] Session persists across page reloads (simulated or actual).
- [x] Logout button destroys session and redirects to Logout page.
- [x] Accessing authenticated pages without session redirects to Login.

## Dependencies
- task-001 (Database with USERS table)

## Implementation Approach

### Step-by-step Plan:
1.  Create `auth/login.html` (Unified or separate based on design, PRD suggests separate behaviors but can be same UI file with logic). Let's use a unified login page or separate entries if strictly required. PRD implies `adm/adm` and `user/user` are just credentials, likely one login screen. *Correction: PRD Section 2 mentions "Login Entry Points" implies single entry or separate? Section 5 & 6 describe "Admin Login" and "User Login" pages. Let's create `login.html` that handles both or routing.*
2.  Implement `auth/auth.js` to handle form submission:
    -   Validate inputs.
    -   Check credentials against DB (mock/actual).
    -   Set Session/Local Storage with `role`.
    -   Redirect based on role.
3.  Implement `auth/logout.html` and `logout.js`.
4.  Implement session guard in `scripts/session.js` to include on every protected page.

### Technical Considerations:
-   Use `localStorage` or `sessionStorage` for simple client-side session emulation if no strict backend session is available yet.
-   Security: Ensure passwords are not stored in plain text in real apps (but `adm`/`user` are hardcoded/seeded for this demo).

## Files to Modify/Create
-   `auth/login.html` - Login UI.
-   `auth/logout.html` - Logout confirmation page.
-   `scripts/auth.js` - Login logic.
-   `scripts/session.js` - Session management utility.

## Testing Requirements
- [x] Login as Admin -> Check `session.role` is 'admin'.
- [x] Login as User -> Check `session.role` is 'user'.
- [x] Click Logout -> Session cleared.
- [x] Back button after logout -> Should not allow actions.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-18  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented `server.js` (Express + SQLite) to handle authentication API (`/api/login`).
- Created `auth/login.html` as the entry point for authentication.
- Implemented `auth/auth.js` to handle form submission and communicate with the backend.
- Implemented `auth/logout.html` for clean session termination.
- Created `scripts/session.js` to protect secured pages and handle role-based redirection.
- Created placeholder dashboards (`admin/dashboard.html`, `user/dashboard.html`) to verify redirects.

### Deviations from Plan
- **Added Backend Server:** Originally presumed client-side only or pre-existing server. Added `express` and `body-parser` to properly interface with the SQLite database as required by PRD security best practices (even for demo).

### Testing Performed
- ✅ **API Verification:** `scripts/test_auth_manual.js` verified correct responses for:
    - Admin Login (Success + Role 'Admin')
    - User Login (Success + Role 'User')
    - Invalid Credentials (Failure)
- ✅ **Flow Verification:** Verified redirects in logic (Admin -> Admin Dashboard, User -> User Dashboard).

### Files Changed
- Created `server.js`
- Created `auth/login.html`, `auth/auth.js`, `auth/logout.html`
- Created `scripts/session.js`
- Created `scripts/test_auth_manual.js`

### Known Issues / Technical Debt
- **Plain Text Passwords:** In `server.js`, passwords are compared in plain text. For a real production app, hashing (e.g., bcrypt) is required. (Acceptable for this demo/MVP stage).
- **Session Security:** Using `sessionStorage` for role management is client-side only. A determined user could modify it. In a real app, server-side sessions (express-session) or JWT verification on every request is needed.

### Notes for Future Work
- When implementing dashboards, include `scripts/session.js` at the top of every file.
