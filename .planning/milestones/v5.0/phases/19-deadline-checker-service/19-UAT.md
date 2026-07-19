# Phase 19 E2E UAT: Deadline Checker Service

This document defines scenarios to verify the daily automatic deadline expiration updates and UI presentation.

## Test Scenarios

### Scenario 1: Standalone Database Cleanup & Expiration Update
1. Ensure there is an active opportunity in the database with a deadline date set to yesterday (e.g. `2026-07-17`).
2. Run the `deadline-checker` pipeline task.
3. Verify in the execution logs that:
   - `SÜRESİ GEÇEN İLAN: ...` is logged for the target opportunity.
   - The database update queries are executed successfully.
   - The opportunity has `is_active` set to `false` and `status` set to `'expired'` in the database.

### Scenario 2: Student Feed Exclusion (Kullanıcılara Gösterilmesin)
1. Log in as a student user.
2. Load the landing page and dashboard listings.
3. Confirm that the expired opportunity (which has `is_active = false`) is not loaded in the opportunity feed (since `GET /api/opportunities` filters out inactive items for normal users).

### Scenario 3: Admin Dashboard Listing (Expired Olarak Listelensin)
1. Log in as an administrator.
2. Navigate to the Admin Dashboard (İlan Yönetim Masası).
3. Confirm that:
   - Expired opportunities are listed in the table.
   - The "Durum" column renders a red status pill: `Expired` (Tarihi Geçmiş) for opportunities with passed deadlines.
   - The admin can view active, pending approval, and expired opportunities side-by-side.
