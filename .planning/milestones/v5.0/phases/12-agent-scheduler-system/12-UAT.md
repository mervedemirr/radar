# Phase 12 E2E UAT: Scalable Backend Agent Scheduler

This document maps scenarios to verify the background agent Scheduler engine operations.

## Test Scenarios

### Scenario 1: Scheduler API GET Verification (/api/admin/scheduler-status)
1. Trigger a GET request to `http://localhost:3001/api/admin/scheduler-status` with authorization header `x-admin-email = demir.merve5570@gmail.com`.
2. Confirm the response contains status code 200 and a JSON body returning `status` with an array of registered scheduler tasks:
   ```json
   {
     "status": [
       {
         "key": "staj",
         "scheduleType": "hours",
         "scheduleValue": [12, 15, 18],
         "lastRun": null,
         "nextRun": "2026-07-19T12:00:00.000Z",
         "runCount": 0
       },
       ...
     ]
   }
   ```
3. Trigger without authorization → confirm response status code of 403.

### Scenario 2: Scheduler Task Grid UI Verification
1. Sign in with the admin email.
2. Go to the "Komuta Merkezi" and select the **Servis & API Bağlantıları** (Registry) tab.
3. Verify that the **Ajan Otomatik Zamanlayıcı (Scheduler)** card is displayed.
4. Verify that four task modules (`staj`, `burs`, `hackathon`, `etkinlik`) are listed under the description.
5. Confirm each task displays its schedule parameters:
   - Type: `HOURS`
   - Value: `[12, 15, 18]`
   - Execution Count: `0 kere`
   - Last Trigger Time
   - Next Trigger Time (estimated date and time)
6. Check that their statuses are flagged as **Aktif** (lime badge).
