# GSD Phase Spec: AI Opportunity Assistant Service
**Milestone:** v5.0 | **Phase:** 23-ai-opportunity-assistant-service
**Author:** Antigravity (Pair Programming with User)
**Status:** Under Discussion (gsd-discuss-phase)

---

## 1. Requirements & Core Functions
The AI Opportunity Assistant service will leverage the existing `@google/genai` (Gemini SDK) infrastructure to provide six core utility functions for administrators to parse, improve, tag, classify, audit, and summarize opportunity listings. No database write operations will be performed by this service.

### Functions Specification:

1. **`generateOpportunity(rawText: string): Promise<Partial<Opportunity>>`**
   - **Input:** Raw unformatted text of a job/internship/scholarship/event posting.
   - **LLM Prompt:** Extract structured fields: title, company, category ('staj' | 'burs' | 'hackathon' | 'etkinlik'), location, deadline (YYYY-MM-DD), description, minGPA, requiredSkills, requiredDocuments.
   - **Response Format:** JSON matching the opportunity structure.

2. **`improveDescription(description: string): Promise<string>`**
   - **Input:** Raw/poorly written opportunity description.
   - **LLM Prompt:** Rewrite the description in a professional, engaging style tailored for university students.
   - **Response Format:** Plain text string.

3. **`generateTags(title: string, description: string): Promise<string[]>`**
   - **Input:** Title and description of an opportunity.
   - **LLM Prompt:** Generate 3-5 relevant skill or topic tags (e.g. 'React', 'SQL', 'Finans').
   - **Response Format:** JSON Array of strings.

4. **`predictCategory(title: string, description: string): Promise<'staj' | 'burs' | 'hackathon' | 'etkinlik'>`**
   - **Input:** Title and description of an opportunity.
   - **LLM Prompt:** Classify the opportunity into exactly one of the four supported categories.
   - **Response Format:** Plain text string (one of the four values).

5. **`detectMissingFields(opportunity: Partial<Opportunity>): Promise<{ missingFields: string[], explanation: string }>`**
   - **Input:** Partially filled opportunity object.
   - **Rules:** Perform logical checks for standard fields (title, company, deadline, etc.) and call Gemini to audit the quality/completeness of the description and requirements.
   - **Response Format:** JSON object containing `missingFields` array and a short Turkish explanation.

6. **`generateSummary(opportunity: Partial<Opportunity>): Promise<string>`**
   - **Input:** Opportunity object.
   - **LLM Prompt:** Write a friendly, motivating 2-sentence summary for university students.
   - **Response Format:** Plain text string.

---

## 2. Infrastructure Details
- **LLM Model:** `gemini-2.0-flash` (via `@google/genai`).
- **Authentication:** `process.env.GEMINI_API_KEY`.
- **Environment:** Node.js (backend service).
- **Target File:** `C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AIOpportunityAssistant.js`
