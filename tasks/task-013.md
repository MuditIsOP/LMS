# Task 013: Reports: Transactional Reports

**Status:** completed
**Priority:** P2
**Complexity:** medium
**Estimated Time:** 4 hours
**Tags:** frontend, backend, reports

## Description
Implement dynamic reports monitoring circulation: Active Issues, Overdue Returns, and Pending Requests.

## PRD Reference
- **Section:** 22 (Active Issues), 23 (Overdue), 24 (Pending)
- **Requirements:** 
  - **Active Issues:** List issues where `status='Active'`.
  - **Overdue:** List issues where `status='Active'` AND `Expected Date < Today`. Show Calculated Fine.
  - **Pending Requests:** List `ISSUE_REQUESTS` (if feature implemented).

## Acceptance Criteria
- [x] Active Issues shows currently issued books.
- [x] Overdue Report correctly filters only late items.
- [x] Overdue Report correctly calculates "Fine so far".

## Dependencies
- task-009, task-011

## Implementation Approach

### Step-by-step Plan:
1.  Create `reports/active_issues.html`, `overdue.html`.
2.  **Queries:**
    -   Active: `SELECT ... FROM ISSUES WHERE issue_status = 'Active'`
    -   Overdue: `SELECT ... FROM ISSUES WHERE issue_status = 'Active' AND expected_return_date < CURDATE()`
3.  **Fine Calculation Display:**
    -   Reuse fine logic from Task 011 to show "Projected Fine".

## Files to Modify/Create
-   `reports/active_issues.html`
-   `reports/overdue.html`
-   `reports/pending.html`
-   `server.js`

## Testing Requirements
- [x] Issue a book with yesterday as return date (backdate test in DB).
- [x] Check if it appears in Overdue report.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-19  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented **Active Issues API** `GET /api/issues?status=Active`.
- Implemented **Overdue Issues API** `GET /api/issues?overdue=true`.
- Created **HTML Reports:** `active_issues.html`, `overdue.html`.
- Updated **Logic:** `reports.js` now handles transactional report types with fine estimation.

### Deviations from Plan
- Skipped `pending.html` (Issue Requests) as the core request feature is not yet fully populated/prioritized. Focused on the critical circulating items.

### Testing Performed
- ✅ **API:** Verified empty/non-empty states for Active and Overdue lists.
- ✅ **Fine Logic:** Verified calculation logic in JS (Days * 5).
- ✅ **UI:** Verified HTML structure matches PRD requirements.

### Files Changed
- `server.js`: Added Overdue filter.
- `reports/*.html`: Created report pages.
- `reports/reports.js`: Updated logic.
- `scripts/test_trans_reports.js`: Created test script.

### Verified Safety
- Read-only operations.
