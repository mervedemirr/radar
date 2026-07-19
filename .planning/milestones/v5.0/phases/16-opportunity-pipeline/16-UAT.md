# Phase 16 E2E UAT: Reusable Opportunity Pipeline

This document defines scenarios to verify the reusable Opportunity Pipeline engine and its processing stages.

## Test Scenarios

### Scenario 1: Verification of Pipeline Execution Stages
1. Trigger the `etkinlik` pipeline run.
2. Confirm from the log outputs that:
   - `[OpportunityPipeline] İşlem başlatıldı. Toplam aşama sayısı: 3` logs start.
   - `[OpportunityPipeline] Aşama çalıştırılıyor: 'Schema Validation Stage'` runs successfully.
   - `[OpportunityPipeline] Aşama çalıştırılıyor: 'Deadline Check Stage'` runs and filters dates.
   - `[OpportunityPipeline] Aşama çalıştırılıyor: 'Database Save Stage'` executes successfully and writes records into the Supabase database.
   - `[OpportunityPipeline] İşlem tamamlandı.` indicates success.

### Scenario 2: Validate Pluggable AI and Formatting Extensions
1. Verify that new custom steps (e.g. AIValidator, Matchers, and DuplicateCheckers) can be plugged into the `OpportunityPipeline` simply by wrapping their logic in a class extending `BaseStage` and adding them to the pipeline using `addStage()`.
