# Phase 18 E2E UAT: Duplicate Checker Stage

This document defines scenarios to verify the de-duplication stage in the pipeline.

## Test Scenarios

### Scenario 1: Batch De-duplication (Pruning inside crawled batch)
1. Feed the `OpportunityPipeline` with a batch containing identical entries (e.g. duplicate mock items with identical links or similar titles/companies).
2. Run the `etkinlik` pipeline.
3. Confirm in the execution logs that:
   - `[Duplicate Check Stage] YİNELENEN İLAN ELENDİ (Batch İçi): ...` is logged.
   - Only one unique instance passes to the deadline check and database save stages.

### Scenario 2: Database De-duplication (Pruning against saved records)
1. Ensure a mock opportunity (e.g. "Global AI Summit Istanbul 2026") has already been written to the Supabase database.
2. Trigger the pipeline to run again, crawling the same mock item.
3. Verify in the execution logs that:
   - `[Duplicate Check Stage] YİNELENEN İLAN ELENDİ (Veritabanı): "Global AI Summit Istanbul 2026"` is logged.
   - The duplicate entry is filtered out, preventing duplicate database writes.

### Scenario 3: Fuzzy Match Verification (Levenshtein similarity)
1. Create two opportunities with slightly different titles and companies (e.g. "Global AI Summit Istanbul 2026" vs "Global AI Summit Ist 2026") on the same category and deadline.
2. Run them through the pipeline.
3. Verify that the Levenshtein similarity scores (e.g. title: %94, company: %100) exceed the 85% threshold, categorizing them as duplicates and pruning the duplicate entry.
