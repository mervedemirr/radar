# GSD Phase Plan: AI Opportunity Type Prediction
**Milestone:** v5.0 | **Phase:** 26-ai-opportunity-type-prediction
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Implementation Blueprint
- Update the backend Google GenAI prompt inside `generateOpportunity` in `AIOpportunityAssistant.js` to include the `"opportunityType"` field and its allowed string values.
- Add `predictOpportunityType(title, description)` inside `AIOpportunityAssistant.js` to guess type using Gemini models.
- Register `predictOpportunityType` action route in `server.js`POST `/api/admin/assistant`.
- Fix the `generateOpportunity` rawText parameter check in `server.js` to parse both `payload?.text` and `payload?.rawText`.
- Alter the Supabase database table `public.opportunities` to add `opportunity_type` column (create migration file `20260719_add_opportunity_type_to_opportunities.sql`).
- Update `server.js` GET and POST routes for `/api/opportunities` and `DatabaseSaveStage.js` pipeline stage to read/write `opportunity_type` column.
- Update `src/types.ts` model definition of `Opportunity`.
- Update `AdminDashboard.tsx` frontend to store `opportunityType` state, display selection select in draft form, and include it in the real-time AI Analiz grid.
