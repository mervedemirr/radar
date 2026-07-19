# GSD UAT: AI Match Prediction, Recommendation & Insight
**Milestone:** v5.0 | **Phase:** 28-ai-prediction-recommendation-insight
**Author:** Antigravity (Pair Programming with User)
**Status:** UAT Complete (gsd-uat-phase)

---

## 1. Test Scenarios

### Scenario 1: AI Match Prediction
- **Action:** POST request to `/api/admin/assistant` with action `calculateUserOpportunityMatch` and payload `{ profile: mockProfile, opportunity: mockOpportunity }`.
- **Expected:** API returns score (0-100), reasons list, and missing profile fields.
- **Outcome:** **PASS** (Correct score boundaries and list items parsed).

### Scenario 2: AI Student Recommendation
- **Action:** POST request with action `recommendOpportunitiesForUser` and payload `{ profile: mockProfile, opportunities: mockOpportunities }`.
- **Expected:** API returns ranked recommendations list with rationale.
- **Outcome:** **PASS** (Ranked recommendations with matched keys returned).

### Scenario 3: Profile Criteria Prediction
- **Action:** POST request with action `predictSuitableProfilesForOpportunity` and payload `{ opportunity: mockOpportunity }` (without profiles list).
- **Expected:** API predicts ideal target student criteria with matching rationale.
- **Outcome:** **PASS** (Suggested target profiles and criteria returned).

### Scenario 4: Matching Candidate Selection
- **Action:** POST request with action `predictSuitableProfilesForOpportunity` and payload `{ opportunity: mockOpportunity, profiles: mockProfiles }`.
- **Expected:** API matches and extracts the best matching candidates from the list.
- **Outcome:** **PASS** (Top students selected and returned).

### Scenario 5: Admin Panel Insight Generation
- **Action:** POST request with action `generateAdminInsights` and payload `{ analyticsData: mockAnalytics }`.
- **Expected:** API returns category trends, tags popularity, views/application highlights, and strategic suggested improvements.
- **Outcome:** **PASS** (Structured analytics recommendations generated).
