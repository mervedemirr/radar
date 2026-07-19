# GSD Phase Spec: AI Content Generation
**Milestone:** v5.0 | **Phase:** 27-ai-content-generation
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Scope & Requirements
Extend the existing AI Opportunity Assistant (`AIOpportunityAssistant.js`) and its REST endpoints in `server.js` to provide the following AI content generation capabilities. No new AI system is to be created, and no existing service is to be rewritten.

### Capabilities & Specifications:

1. **Title Suggestion (`suggestTitle`)**
   - **Input:** `description` (string, required), `company` (string, optional), `category` (string, optional).
   - **Behavior:** Instruct Gemini to analyze the description and context, then suggest 3 catchy, clear, and professional titles.
   - **Output:** JSON array of strings containing the suggested titles: `["Title 1", "Title 2", "Title 3"]`.

2. **Professional Description (`generateProfessionalDescription`)**
   - **Input:** `description` (string, required).
   - **Behavior:** Polishes and expands (if needed) the provided draft description into a highly professional, well-structured description in Turkish, correcting grammatical issues and improving readability.
   - **Output:** Clean Turkish string of the professional description.

3. **Short Summary Generation (`generateShortSummary`)**
   - **Input:** `opportunity` (object, required) containing fields like `title`, `company`, `category`, `description`, `deadline`, and `requiredSkills`.
   - **Behavior:** Generates a 2-3 sentence short summary specifically tailored for university students. It should be warm, motivational, and capture key details (company, role, deadline).
   - **Output:** Clean Turkish string of the 2-3 sentence summary.

4. **SEO Description Generation (`generateSeoDescription`)**
   - **Input:** `opportunity` (object, required) containing fields like `title`, `company`, `category`, and `description`.
   - **Behavior:** Generates an optimized SEO meta description, containing key search terms, in under 160 characters.
   - **Output:** Clean Turkish string of the SEO description.

5. **Tag Suggestion (`suggestTags`)**
   - **Input:** `title` (string, required), `description` (string, required).
   - **Behavior:** Suggests 3-5 highly relevant skill/technology/field tags for the opportunity.
   - **Output:** JSON array of strings containing the suggested tags: `["Tag 1", "Tag 2", "Tag 3"]`.

## 2. API Design & Routes
We will expose these capabilities inside the unified POST `/api/admin/assistant` route in `server.js` via the following action keys:
- `suggestTitle` (payload: `{ description, company, category }`)
- `generateProfessionalDescription` (payload: `{ description }`)
- `generateShortSummary` (payload: `{ opportunity }`)
- `generateSeoDescription` (payload: `{ opportunity }`)
- `suggestTags` (payload: `{ title, description }`)

## 3. Architecture Constraints
- **No architectural drift:** Rely strictly on the existing `@google/genai` infrastructure.
- **No direct database side effects:** These content generation helper APIs do not perform any DB read/writes themselves. They are pure text/JSON analysis and generation utilities.
