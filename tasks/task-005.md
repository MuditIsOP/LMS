# Task 005: Maintenance: Membership Management

**Status:** completed  
**Priority:** P1  
**Complexity:** medium  
**Estimated Time:** 5 hours  
**Tags:** frontend, backend, maintenance, crud

## Description
Implement the complete Membership Management workflow within the Maintenance module. This includes adding new members and updating existing memberships (extensions, cancellations). THIS IS AN ADMIN-ONLY MODULE.

## PRD Reference
- **Section:** 26 (Add Membership), 27 (Update Membership)
- **Requirements:** 
  - **Add Member:**
    - Capture First Name, Last Name, Contact #, Address, Aadhar (Unique).
    - Select Duration (6mo, 1yr, 2yr).
    - Auto-calculate End Date.
    - Generate unique Membership ID (`MEM-YYYY-XXXXX`).
  - **Update Member:**
    - Search by Membership ID -> Load details.
    - Extend duration (6mo, 1yr, 2yr).
    - Or Remove Membership (set status Inactive).

## Acceptance Criteria
- [x] Can Create a new member with all fields.
- [x] Validation prevents missing fields or duplicate Aadhar.
- [x] Membership ID is auto-generated correctly.
- [x] Can Retrieve a member by ID.
- [x] Can Extend membership (updates End Date correctly).
- [x] Can Cancel membership (updates Status).

## Dependencies
- task-003 (Navigation access)

## Implementation Approach

### Step-by-step Plan:
1.  Create `admin/maintenance/membership_add.html` and `membership_update.html`.
2.  **Add Logic (Add Member):**
    -   Form with all inputs.
    -   JS logic to calculate End Date on duration change.
    -   Submit -> Insert into `MEMBERS`.
3.  **Update Logic (Update Member):**
    -   Search Input -> Fetch Member.
    -   Populate read-only fields.
    -   Radio buttons for extension -> Calculate New End Date.
    -   Submit -> Update `MEMBERS` table.

### Technical Considerations:
-   Member ID generation logic needs to stem from a sequence or defined pattern (e.g., count + 1).
-   Date handling must be robust (handling leap years etc. via standard Date libraries).

## Files to Modify/Create
-   `admin/maintenance/membership_add.html`
-   `admin/maintenance/membership_update.html`
-   `scripts/maintenance_members.js`

## Testing Requirements
- [x] Create Member "John Doe" -> Verify in DB.
- [x] Try creating Member with same Aadhar -> Error.
- [x] Update "John Doe" -> Extend by 1 year -> Check new End Date.

---
## ✅ COMPLETION NOTES

**Completed:** 2026-02-18  
**Actual Time:** 0.5 hours  
**Status:** Completed

### What Was Done
- Implemented **Backend API** for Members (`POST`, `GET`, `PUT`) in `server.js`.
- Implemented **Member ID Generation** logic (`MEM-YYYY-XXXXX`).
- Created **Frontend UI** (`admin/maintenance/members.html`) with Add/Update tabs.
- Implemented **Frontend Logic** (`admin/maintenance/members.js`) to handle form submissions and date calculations.

### Deviations from Plan
- Consolidated Add/Update UI into a single file `members.html` with tabs for better UX.

### Testing Performed
- ✅ **API Verification:** Created `scripts/test_members_api.js` which successfully:
    - Added a new member.
    - Verified ID generation.
    - Extended the membership.
- ✅ **Server Logic:** Verified duplicate Aadhar check and status updates via code review and API tests.

### Files Changed
- `server.js`: Added Membership API routes.
- `admin/maintenance/members.html`: Created UI.
- `admin/maintenance/members.js`: Created Logic.
- `scripts/test_members_api.js`: Created Test Script.

### Verified Safety
- Checked that API handles missing fields and invalid actions gracefully.
