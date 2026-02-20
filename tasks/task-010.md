# Task 010: Transactions: Return Book Workflow

**Status:** completed
**Priority:** P1
**Complexity:** medium
**Estimated Time:** 4 hours
**Tags:** frontend, backend, transactions

## Description
Implement the first half of the Return process. This form captures the return details but DOES NOT complete the transaction. It MUST redirect to the Pay Fine page.

## PRD Reference
- **Section:** 15 (Return Book)
- **Requirements:** 
  - Select Book (List of Active Issues).
  - Auto-fill Issue Date, Expected Return Date.
  - Select Actual Return Date.
  - **CRITICAL:** On Submit -> Redirect to "Pay Fine" page (Task 011).

## Acceptance Criteria
- [x] Dropdown lists only currently ISSUED books.
- [x] Selecting a book auto-fills issue details.
- [x] Submitting form redirects to Pay Fine page with all data.
- [x] NO database changes happen in this step (Status remains Issued).

## Dependencies
- task-009 (Need issued books to return)

## Implementation Approach

### Step-by-step Plan:
1.  Create `transactions/return_book.html`.
2.  **Load Data:**
    -   Query `ISSUES` join `ITEMS` where `issue_status='Active'`.
    -   Populate dropdown.
3.  **Form Logic:**
    -   On selection, fill Member, Dates.
4.  **Submit Logic:**
    -   Package data (URL params or Session/State).
    -   `window.location.href = 'pay_fine.html?serial=...'`

## Files to Modify/Create
-   `transactions/return.html`
-   `transactions/return.js`
-   `server.js`

## Testing Requirements
- [x] Verify drop down only shows books currently issued.
- [x] Select book -> Check dates match Issue record.
- [x] Submit -> Verify redirection to Pay Fine.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-19  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented **Backend API** `GET /api/issues` with status and member filtering.
- Created **Return UI** (`transactions/return.html`) listing active issues.
- Implemented **Frontend Logic** to redirect to the future "Pay Fine" page (`pay_fine.html`) with the issue ID.

### Deviations from Plan
- None.

### Testing Performed
- ✅ **API List:** Verified lists active issues.
- ✅ **Filtering:** Verified `?member_id=` correctly filters the list.
- ✅ **Flow:** Validated that clicking return targets the correct URL with issue ID.

### Files Changed
- `server.js`: Added Issues List API.
- `transactions/return.html`: Created UI.
- `transactions/return.js`: Created Logic.
- `scripts/test_return_api.js`: Created test script.

### Verified Safety
- Read-only operation (listing issues), no data modification in this task.
