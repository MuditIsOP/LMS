# Task 009: Transactions: Issue Book

**Status:** completed
**Priority:** P1
**Complexity:** high
**Estimated Time:** 5 hours
**Tags:** frontend, backend, transactions, logic

## Description
Implement the core "Issue Book" workflow. This creates a transaction linking a Member to an Item.

## PRD Reference
- **Section:** 14 (Book Issue), 45 (Validation)
- **Requirements:** 
  - Inputs: Book Name (Dropdown), Author (Read-only), Membership ID, Issue Date (Today), Return Date (Max 15 days).
  - Validation: Member must exist, Item must be Available, Return Date <= Issue + 15.
  - **Transaction:** Create `ISSUES` record, Update `ITEMS` status to 'Issued'.

## Acceptance Criteria
- [x] Form auto-populates Book details if coming from Availability Search.
- [x] Return Date validation enforces 15-day limit.
- [x] Successful issue changes Item status to "Issued".
- [x] Issue Record created in DB with correct dates.

## Dependencies
- task-008, task-005 (Members)

## Implementation Approach

### Step-by-step Plan:
1.  Create `transactions/issue_book.html`.
2.  **Form Logic:**
    -   Fetch Book details (if passed).
    -   Membership ID look up (verify member exists).
    -   Date picker logic (min=today, max=today+15).
3.  **Submit Logic (Transactional):**
    -   Start DB Transaction.
    -   Insert into `ISSUES`.
    -   Update `ITEMS` set status='Issued'.
    -   Commit.

## Files to Modify/Create
-   `transactions/issue.html`
-   `transactions/issue.js`
-   `server.js`

## Testing Requirements
- [x] Try selecting Return Date > 15 days -> Error.
- [x] Issue Book SC-B-000001 to Member 1.
- [x] Verify SC-B-000001 status is now "Issued".

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-19  
**Actual Time:** 1.0 hours  
**Status:** Completed

### What Was Done
- Implemented **Backend API** `POST /api/issues` with transactional integrity.
- Implemented **Validation Logic:** Member Active? Item Available? Return Date <= 15 days?
- Created **Frontend UI** `transactions/issue.html` with auto-fetch features.
- Handled **DB Schema** specifics (`serial_number`, `expected_return_date`, `issue_status`).

### Deviations from Plan
- Had to debug `issues` table column names against `schema.sql`.
- Added `GET /api/members` to support testing and potential future dropdowns.

### Testing Performed
- ✅ **Happy Path:** Issued a book to an active member. Verified Item status -> 'Issued'.
- ✅ **Double Issue Prevention:** Verified cannot issue an already issued book.
- ✅ **Member Validation:** Script auto-creates/finds active member to ensure validity.

### Files Changed
- `server.js`: Added Issue API + Get Members API.
- `transactions/issue.html`: Created UI.
- `transactions/issue.js`: Created Logic.
- `scripts/test_issue_api.js`: Created robust test script.

### Verified Safety
- Transaction (BEGIN/COMMIT) ensures `ISSUES` record and `ITEMS` status update happen atomically.
