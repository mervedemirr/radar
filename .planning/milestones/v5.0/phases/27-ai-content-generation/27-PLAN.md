# GSD Phase Plan: AI Content Generation
**Milestone:** v5.0 | **Phase:** 27-ai-content-generation
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Implementation Blueprint

- **Step 1: Update AI Opportunity Assistant Service (`agents/AIOpportunityAssistant.js`)**
  - Implement `suggestTitle(description, company = '', category = '')` to generate a list of 3 titles.
  - Implement `generateProfessionalDescription(description)` to rewrite and improve opportunity descriptions professionally.
  - Implement `generateShortSummary(opportunity)` to write a 2-3 sentence Turkish summary.
  - Implement `generateSeoDescription(opportunity)` to write an optimized SEO description under 160 characters.
  - Implement `suggestTags(title, description)` as a tag generator returning a list of tags.

- **Step 2: Update Server Routes (`server.js`)**
  - Add switch cases in `app.post('/api/admin/assistant')` for the new actions:
    - `suggestTitle`
    - `generateProfessionalDescription`
    - `generateShortSummary`
    - `generateSeoDescription`
    - `suggestTags`

- **Step 3: Update and Run Verification Test Suite (`scratch/test-assistant.js`)**
  - Add test invocations for all 5 new methods.
  - Execute `node scratch/test-assistant.js` to verify LLM prompts and responses.
  - Ensure `npm run lint` succeeds.
