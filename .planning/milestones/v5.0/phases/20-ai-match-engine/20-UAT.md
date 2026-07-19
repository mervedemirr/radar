# Phase 20 E2E UAT: AI Match Engine

This document defines scenarios to verify the automatic background matchmaking computations.

## Test Scenarios

### Scenario 1: AI Match Background Job Execution
1. Trigger a pipeline run or manually save a new opportunity via the admin panel.
2. Confirm from the server execution console that:
   - The opportunity is successfully saved to the database.
   - The background job immediately starts: `[AI Match Engine] Eşleştirme başlatıldı. İlan ID: ...`
   - The engine loads all student profiles.
   - For each student profile, the match score (e.g. `%85`) and reasons are computed.
   - The values are upserted into the `match_scores` table.
   - The database transaction succeeds: `[AI Match Engine] BAŞARILI: Öğrenci "..." için Match Score %85 kaydedildi.`

### Scenario 2: Fallback Programmatic Matching
1. Rename or remove `GEMINI_API_KEY` from `.env.local` to simulate credentials timeout or offline state.
2. Trigger the matchmaking process.
3. Confirm in the logs that:
   - The warning is logged: `[AI Match Engine] UYARI: Gemini API eşleşmesi başarısız oldu... Kural motoruna geçiliyor.`
   - The rule-based engine evaluates CV, GPA constraints, departments, experience years, skills, and interests.
   - A correct score is computed and successfully saved to the database, ensuring zero downtime.
