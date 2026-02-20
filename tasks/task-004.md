# Task 004: User Dashboard & Access Control

**Status:** pending  
**Priority:** P1  
**Complexity:** low  
**Estimated Time:** 2 hours  
**Tags:** frontend, ui, user, security

## Description
Create the User Home Page. This is similar to the Admin Home Page but with CRITICAL access restrictions. The "Maintenance" module must be completely hidden/inaccessible.

## PRD Reference
- **Section:** 10 (User Home Page)
- **Requirements:** 
  - Similar layout to Admin Home.
  - **CRITICAL:** NO "Maintenance" button.
  - "Reports" and "Transactions" buttons PRESENT.
  - Product Details Table PRESENT.
  - Home button routes to User Home.

## Acceptance Criteria
- [ ] Layout matches Admin Home but excludes Maintenance options.
- [ ] Maintenance code/links are physically absent from the DOM (not just hidden with CSS).
- [ ] "Home" button routes correctly to User Home.
- [ ] Direct URL access to Admin pages (if attempted) should be blocked by `session.js`.

## Dependencies
- task-003 (Can reuse styles/components)

## Implementation Approach

### Step-by-step Plan:
1.  Create `user/home.html`.
2.  Copy structure from Admin Home.
3.  **REMOVE** the Maintenance button section.
4.  Update Home button logic (or rely on context-aware `nav.js`).
5.  Implement strict page-level role check: `if (role != 'user') redirect`.

### Technical Considerations:
-   Ensure shared CSS files work for both dashboards.
-   Verify that even if a user guesses the `admin/home.html` URL, they are redirected out (via `session.js` check).

## Files to Modify/Create
-   `user/home.html`
-   `scripts/session.js` (Update with role-based page guarding)

## Testing Requirements
- [ ] Login as User -> Verify Maintenance button is GONE.
- [ ] Try to access `admin/maintenance/index.html` (when created) -> Should error/redirect.
