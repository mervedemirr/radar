# GSD Phase Spec: AI Match Prediction, Recommendation & Insight
**Milestone:** v5.0 | **Phase:** 28-ai-prediction-recommendation-insight
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Scope & Requirements
Extend the existing AI services (`AIMatchEngine.js` and `AIOpportunityAssistant.js`) and registration endpoints in `server.js` to implement AI Prediction, AI Recommendation, and AI Insights.

### Capabilities & Specifications:

1. **AI Match Prediction (`calculateUserOpportunityMatch`)**
   - **Service:** `AIMatchEngine`
   - **Input:** `profile` (user profile object), `opportunity` (opportunity details object).
   - **Behavior:** Instruct Gemini to compare the profile against the opportunity requirements.
   - **Output:** JSON object containing:
     - `score`: number (0-100)
     - `reasons`: array of strings (bullet points explaining the score reasons)
     - `missingProfileFields`: array of strings (profile areas that, if filled, would improve their match or application success)

2. **AI Recommendation (`recommendOpportunitiesForUser`)**
   - **Service:** `AIMatchEngine`
   - **Input:** `profile` (user profile object), `opportunities` (array of opportunity objects).
   - **Behavior:** Recommends the top matching opportunities from the array for the user, with reasons.
   - **Output:** JSON array of recommendation objects:
     - `opportunityId`: ID of the recommended opportunity
     - `reason`: Explanation of why this matches the student profile

3. **AI Recommendation (`predictSuitableProfilesForOpportunity`)**
   - **Service:** `AIMatchEngine`
   - **Input:** `opportunity` (opportunity object), `profiles` (optional array of profiles).
   - **Behavior:**
     - If profiles are provided: matches and selects the best profiles from the list.
     - If profiles are not provided: predicts target profile criteria / user archetypes (e.g. required major, skills, grade) that would be ideal.
   - **Output:** JSON object containing:
     - `suitableProfiles`: array of objects containing `profileId`/`name` and `suitabilityReason`.

4. **AI Insight (`generateAdminInsights`)**
   - **Service:** `AIOpportunityAssistant`
   - **Input:** `analyticsData` (object containing category stats, tags stats, views count, applications count).
   - **Behavior:** Analyzes trends, popularity, and general engagement to suggest action items.
   - **Output:** JSON object containing:
     - `trendCategories`: array of objects showing trend score and reasoning
     - `popularTags`: array of tags with count and trend direction
     - `mostViewed`: array of most viewed opportunities
     - `mostApplied`: array of most applied opportunities
     - `suggestedImprovements`: array of strings (AI actions for admins)

## 2. API Design & Routes
We will expose these capabilities inside the unified POST `/api/admin/assistant` route in `server.js` via the following action keys:
- `calculateUserOpportunityMatch`
- `recommendOpportunitiesForUser`
- `predictSuitableProfilesForOpportunity`
- `generateAdminInsights`
