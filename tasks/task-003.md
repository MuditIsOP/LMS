# Task 003: Admin Dashboard & Navigation

**Status:** pending  
**Priority:** P1  
**Complexity:** medium  
**Estimated Time:** 3 hours  
**Tags:** frontend, ui, admin

## Description
Build the Admin Home Page. This serves as the central hub for the Admin user, providing access to Maintenance, Reports, and Transactions modules. It also displays the Product Details Reference Table and standard navigation elements.

## PRD Reference
- **Section:** 9 (Admin Home Page - Complete Layout)
- **Requirements:** 
  - Display "Library Management System" title.
  - Three main buttons: Maintenance, Reports, Transactions.
  - Product Details Reference Table (Code, Category, Range).
  - Navigation: Chart Link, Home Button (Context-aware), Back Button, Log Out.

## Acceptance Criteria
- [ ] Setup correct layout matching PRD.
- [ ] All three module buttons are present and clickable (links can be placeholders for now).
- [ ] Product Categories table displays all 5 categories with correct ranges.
- [ ] "Home" button routes to Admin Home.
- [ ] "Log Out" triggers logout workflow.

## Dependencies
- task-002 (Authentication & Session)

## Implementation Approach

### Step-by-step Plan:
1.  Create `admin/home.html`.
2.  Implement formatting/CSS in `styles/main.css` to match "premium" aesthetic (Section 9 layout).
3.  Add the Product Details Table with hardcoded HTML data (static reference).
4.  Add Navigation Bar with Logout, Home, Back.
5.  Link module buttons (will point to 404/placeholders initially until modules built).

### Technical Considerations:
-   Use a shared `nav.js` or component for the navigation bar to reuse code.
-   Ensure CSS handles the table structure elegantly.

## Files to Modify/Create
-   `admin/home.html`
-   `styles/main.css`
-   `components/nav.js` (Optional reusable nav)

## Testing Requirements
- [ ] Verify table content matches PRD Section 4.1 exactly.
- [ ] Click Maintenance -> Should go to (future) maintenance menu.
- [ ] Click Logout -> Should go to Logout page.
