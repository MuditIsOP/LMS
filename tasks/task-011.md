# Task 011: Transactions: Pay Fine & Completion

**Status:** completed
**Priority:** P1
**Complexity:** high
**Estimated Time:** 5 hours
**Tags:** frontend, backend, transactions, finance

## Description
This is the final step of the Return workflow. It handles Fine Calculation, Payment confirmation, and closing the Issue transaction.

## PRD Reference
- **Section:** 16 (Pay Fine), 38 (Fine Algo)
- **Requirements:** 
  - Receive data from Return Book page.
  - **Algo:** `If Actual > Expected: Fine = (Actual - Expected) * Rate`.
  - Display Calculated Fine.
  - If Fine > 0: "Fine Paid" checkbox is MANDATORY.
  - Submit -> Update databases (ISSUES closed, ITEMS available).

## Acceptance Criteria
- [x] Fine calculates correctly based on dates (e.g., 2 days late * Rate).
- [x] If Fine > 0, cannot submit without "Fine Paid" checked.
- [x] Successful completion updates:
    -   `ISSUES`: status='Returned', actual_return_date=..., fine=...
    -   `ITEMS`: status='Available', current_issue_id=NULL.

## Dependencies
- task-010

## Implementation Approach

### Step-by-step Plan:
1.  Create `transactions/pay_fine.html`.
2.  **On Load:**
    -   Parse params from Task 010.
    -   Run Fine Calculation Logic.
    -   Render UI (Fine amount, Checkbox).
3.  **Validation:**
    -   Script to check Checkbox if Fine > 0.
4.  **Submit (Transactional):**
    -   Updates to all tables.

## Files to Modify/Create
-   `transactions/pay_fine.html`
-   `scripts/pay_fine.js`

## Testing Requirements
- [x] Return book 1 day late -> Check Fine amount.
- [x] Try checking out without paying -> Fail.
- [x] Pay and Submit -> Check item is "Available" again.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-19  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented **Fine Calculation API** `GET /api/fines/:issue_id`.
- Implemented **Return & Pay API** `POST /api/fines/:issue_id/pay`.
- Created **Pay Fine UI** (`transactions/pay_fine.html`) with dynamic fine display.
- Implemented **Transactional Return Logic** (Close Issue, Open Item).

### Deviations from Plan
- None.

### Testing Performed
- ✅ **Calculation:** Verified correct days overdue and fine amount (Rate: 5/day).
- ✅ **Payment Flow:** Verified calling Pay endpoint closes the issue.
- ✅ **Item Status:** Verified Item becomes "Available" for re-issue.

### Files Changed
- `server.js`: Added Fine APIs.
- `transactions/pay_fine.html`: Created UI.
- `transactions/pay_fine.js`: Created Logic.
- `scripts/test_fine_api.js`: Created test script.

### Verified Safety
- Transaction ensures money/status updates happen together.
