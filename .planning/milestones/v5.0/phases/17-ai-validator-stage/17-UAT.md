# Phase 17 E2E UAT: AI Validator Pipeline Stage

This document defines scenarios to verify the AI-powered validation checks and confidence scoring in the pipeline.

## Test Scenarios

### Scenario 1: AI Validator Pipeline Execution (Threshold >= 90%)
1. Ensure the pipeline runs on normal, valid opportunity descriptions (e.g. standard Eventbrite mock events).
2. Verify in the execution logs that:
   - `AI Validator Stage` starts.
   - A confidence score (e.g. 100% or 95%) is assigned.
   - The status logs output: `isActive: true` (automatically published).
   - `aiBrief` contains structured checkmarks for all evaluated items.

### Scenario 2: Admin Approval Routing (Threshold < 90%)
1. Test with an opportunity description that triggers low confidence (e.g. missing crucial details, extremely short descriptions, or containing spam-like words).
2. Verify in the logs that:
   - A confidence score under 90% is computed.
   - The status logs output: `isActive: false` (sent to admin approval).
   - The database save stage writes the opportunity with `is_active: false` in Supabase.
   - Confirm that the opportunity is hidden from student categories but appears in the Admin Dashboard list as inactive (onay bekleyen).
