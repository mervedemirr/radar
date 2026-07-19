# Phase 11 SPEC: Scalable Backend Agent/Worker Architecture

## 1. Goal
We want to establish a scalable, modular, and service-oriented backend Agent/Worker architecture for the Radar project. These agents run as backend services (independent of the frontend) to scrape/generate, validate, deduplicate, filter, and write opportunities to Supabase.

---

## 2. Directory Structure
All agent-related code will live under the root folder `agents/`:
- `agents/BaseAgent.js`: Common base class for logging, error handling, status tracking, and running workflows.
- `agents/CrawlerAgent.js`: Base class for scraping opportunities. Exposes `generateMockData()` for stubbing.
- `agents/InternshipAgent.js`: Crawler for internships (category: `staj`).
- `agents/ScholarshipAgent.js`: Crawler for scholarships (category: `burs`).
- `agents/EventAgent.js`: Crawler for events (category: `etkinlik`).
- `agents/HackathonAgent.js`: Crawler for hackathons (category: `hackathon`).
- `agents/AIValidator.js`: AI-based validation. Calculates suitability fit metrics, parses descriptions, and generates a structured summary using simulated NLP or the Gemini API.
- `agents/DuplicateChecker.js`: Queries existing records and flags duplicates using title-company similarity string matching.
- `agents/DeadlineChecker.js`: Checks deadlines, flags expired ads, and sets days remaining constraints.
- `agents/DatabaseWriter.js`: Inserts or updates the opportunities into Supabase.
- `agents/AgentRegistry.js`: Orchestrates the crawler and processors in a pipeline format. Exposes an execution runner.
- `agents/index.js`: Exposes imports and bootstrap functions.

---

## 3. Communication and Data Pipeline
A typical run follows a sequential processing pipeline:
```
[CrawlerAgent] ➔ Output: Array of raw Opportunity Drafts
       ↓
[AIValidator] ➔ Output: Computes fit scores, generates AI summaries
       ↓
[DuplicateChecker] ➔ Output: Matches against DB; filters duplicate entries
       ↓
[DeadlineChecker] ➔ Output: Computes days remaining; flags/excludes expired entries
       ↓
[DatabaseWriter] ➔ Output: Commits transactions to Supabase; returns count
```

---

## 4. Integration with Express Server
We will register a POST endpoint `/api/admin/run-agent` in `server.js`:
- Inputs: `{ category: 'staj' | 'burs' | 'hackathon' | 'etkinlik' }`
- Execution: Loads `AgentRegistry`, runs `runPipeline` for the category, and returns logs and result summary.
- Access Guard: Admin email header check (`x-admin-email = demir.merve5570@gmail.com`).
