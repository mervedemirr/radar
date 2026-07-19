# Phase 14 E2E UAT: Eventbrite Provider Integration

This document defines scenarios to verify the Eventbrite integration's connection, token lookup, timeout/retry handlers, data normalization, database writing, and pipeline bypass configurations.

## Test Scenarios

### Scenario 1: Pipeline Trigger & Validation Bypass (Admin Trigger)
1. Sign in with the admin email.
2. Trigger the Event Ajanı execution (category: `etkinlik`) from the Admin Dashboard or via a POST request to:
   `http://localhost:3001/api/admin/run-agent` with body `{ "category": "etkinlik" }` and authorization headers.
3. Confirm in the response / logs:
   - `[Pipeline] AI Validator atlandı (aktif değil).` is appended to logs.
   - `[Pipeline] Duplicate Checker atlandı (aktif değil).` is appended to logs.
   - Deadline checker runs.
   - The database writer receives the normalized data and inserts or updates it in Supabase.

### Scenario 2: Error Handling & Metrics (Invalid/Missing API Key)
1. Ensure the `EVENTBRITE_API_KEY` is not set or set to `"MY_EVENTBRITE_API_KEY"` in `.env.local`.
2. Run the `etkinlik` pipeline.
3. Confirm in the logs:
   - `[EventAgent] HATA: EVENTBRITE_API_KEY .env dosyasında yapılandırılmamış veya varsayılan değerde.` is logged.
   - `[EventAgent] UYARI: API anahtarı eksik olduğu için taslak (mock) verilere geçiş yapılıyor.` is logged.
4. Retrieve the sources list via `GET /api/admin/sources` and verify that for `eventbrite-api`:
   - `errorCount` has incremented by 1.
   - `lastScanDate` is updated to the current timestamp.

### Scenario 3: Database Serialization Checks
1. Query the `opportunities` table in Supabase or the dashboard list.
2. Verify that inserted Eventbrite records:
   - Have IDs matching the pattern `eventbrite-{id}`.
   - Have their category set to `etkinlik`.
   - Have the `source` set to `Eventbrite`.
   - Contain the formatted YYYY-MM-DD `deadline` extracted from `event.start.local`.
   - Set `is_online` correctly matching the `online_event` property.
