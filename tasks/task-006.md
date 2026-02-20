# Task 006: Maintenance: Books & Movies Management

**Status:** completed  
**Priority:** P1  
**Complexity:** high  
**Estimated Time:** 6 hours  
**Tags:** frontend, backend, maintenance, logic

## Description
Implement the Add/Update functionality for Books and Movies. The critical component here is the **Serial Number Auto-Generation Algorithm** based on category and type, and generating multiple items in bulk based on Quantity.

## PRD Reference
- **Section:** 28 (Add Book/Movie), 29 (Update Book/Movie), 41 (Serial Number Algo)
- **Requirements:** 
  - **Add Item:**
    - Inputs: Type (Book/Movie), Name, Author, Category (SC/EC/FC/CH/PD), Cost, Procurement Date, Quantity.
    - **Logic:** Generate `Quantity` number of records.
    - **Serial:** `[CAT]-[TYPE]-[SEQ]` (e.g., `SC-B-000001`).
  - **Update Item:**
    - Select by Serial No -> Load details.
    - Update Status (Issued, Lost, Damaged, Withdrawn, Available).

## Acceptance Criteria
- [x] Add Item with Quantity = 3 creates 3 distinct DB records.
- [x] Serial numbers are sequential and unique per Category/Type.
- [x] Correctly handling Book vs Movie codes (`B` vs `M`).
- [x] Update status reflects database change immediately.
- [x] Cannot change status to "Issued" manually (must use Transaction flow).

## Dependencies
- task-003

## Implementation Approach

### Step-by-step Plan:
1.  Create `admin/maintenance/items.html`.
2.  **Algorithm Implementation:**
    -   Function `generateNextSerial(category, type)`:
        -   Query MAX serial for pattern `CAT-TYPE-%`.
        -   Increment number.
        -   Format with leading zeros (000001).
3.  **Bulk Creation Loop:**
    -   Loop `n` times (Quantity).
    -   Generate Serial -> Insert Record.
4.  **Update Logic:**
    -   Simple status update query.

### Technical Considerations:
-   **Concurrency:** Auto-generation needs to be safe. Since this is local/simulated, simple sequential logic is fine. In high-concurrency, we'd need locks.
-   Category Mapping: Ensure SC/EC/etc maps correctly to names for display.

## Files to Modify/Create
-   `admin/maintenance/items.html`
-   `admin/maintenance/items.js`
-   `server.js`

## Testing Requirements
- [x] Add 2 Science Books -> `SC-B-000001`, `SC-B-000002`.
- [x] Add 1 Science Movie -> `SC-M-000001` (Separate sequence).
- [x] Add 1 Fiction Book -> `FC-B-000001`.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-18  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented **Backend API** for Items (`POST` Bulk, `PUT`, `GET`) in `server.js`.
- Implemented **Serial Number Auto-Generation** (`CAT-TYPE-SEQ`) with bulk support.
- Created **Frontend UI** (`admin/maintenance/items.html`) for adding/updating Books & Movies.
- Implemented **Logic** (`admin/maintenance/items.js`) to display generated serials.

### Deviations from Plan
- Consolidated Add/Update UI into a single file `items.html`.

### Testing Performed
- ✅ **API Verification:** `scripts/test_items_api.js` confirmed:
    - Bulk creation of Science Books (`SC-B-XXXXXX`).
    - Sequential serial numbering.
    - Status updates.
    - Blocking of "Issued" status via update endpoint (Correctly restricted).

### Files Changed
- `server.js`: Added Items API routes.
- `admin/maintenance/items.html`: Created UI.
- `admin/maintenance/items.js`: Created UI Logic.
- `scripts/test_items_api.js`: Created Test Script.

### Verified Safety
- Checked that Quantity < 1 is rejected.
- Checked that forbidden status updates are blocked.
