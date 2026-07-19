# Phase 15 E2E UAT: Provider System Refactoring

This document maps scenarios to verify the Provider interface methods (`connect`, `fetch`, `normalize`, `validate`, `save`, `disconnect`) during execution.

## Test Scenarios

### Scenario 1: Verification of Shared Lifecycle Executions
1. Trigger the `etkinlik` pipeline run.
2. Confirm from execution logs that:
   - `[Event Crawler Agent] Sağlayıcı (Provider) başlatılıyor: Eventbrite` indicates the delegating step has launched.
   - `connect()` logic successfully attempts API configuration lookups.
   - Standard logging headers `[Eventbrite]` output connection alerts.
   - Fallback mock data triggers, verifying that standard normalization, validation, and database writing run.

### Scenario 2: Validate Unified Connection Settings & Metrics updates
1. Check that pipeline runs update `SourceManager` scan metrics correctly.
2. Verify that transient request attempts log sequential attempt indices (e.g. `Bağlantı denemesi başarısız (1/4)`).

### Scenario 3: Extensibility Proofing (Adding Future Providers)
1. Verify that new sources (like Meetup, Jooble, Careerjet) can be added simply by creating classes extending `BaseProvider` and placing them in the respective agent's `providers` array, keeping the base crawling logic unchanged.
