# GSD Phase Plan: AI Match Prediction, Recommendation & Insight
**Milestone:** v5.0 | **Phase:** 28-ai-prediction-recommendation-insight
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Implementation Blueprint

- **Step 1: Update AI Match Engine Service (`agents/AIMatchEngine.js`)**
  - Implement getter `get ai()` to retrieve or initialize Gemini API client.
  - Implement `calculateUserOpportunityMatch(profile, opportunity)` to generate score, reasons, and missing profile fields. Include rule-based fallback logic.
  - Implement `recommendOpportunitiesForUser(profile, opportunities)` to filter and recommend opportunities with reasoning. Include local fallback logic.
  - Implement `predictSuitableProfilesForOpportunity(opportunity, profiles = [])` to predict target criteria or match best students. Include local fallback logic.

- **Step 2: Update AI Opportunity Assistant Service (`agents/AIOpportunityAssistant.js`)**
  - Implement `generateAdminInsights(analyticsData)` to generate category trends, popular tags, viewing/application highlights, and admin actions.

- **Step 3: Update Server Routes (`server.js`)**
  - Add switch cases in `app.post('/api/admin/assistant')` for the new actions:
    - `calculateUserOpportunityMatch`
    - `recommendOpportunitiesForUser`
    - `predictSuitableProfilesForOpportunity`
    - `generateAdminInsights`

- **Step 4: Update and Run Verification Test Suite (`scratch/test-assistant.js`)**
  - Add test invocations for all 4 new methods.
  - Execute `node scratch/test-assistant.js` to verify LLM prompts and responses.
  - Ensure `npm run lint` succeeds.
