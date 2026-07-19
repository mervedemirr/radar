# Phase 14 SPEC: Eventbrite Provider Integration

## 1. Goal
We want to develop the first real event provider integration by connecting the existing `EventAgent` to the Eventbrite API.
The provider must:
- Retrieve its configuration dynamically from the `SourceManager` (`eventbrite-api`).
- Load its API Token from `.env` (`EVENTBRITE_API_KEY`).
- Connect to the Eventbrite API to pull events (using organization-level and/or personal event endpoints).
- Parse and normalize the raw Eventbrite event schema into Radar's common `Opportunity` model.
- Store the normalized results into the Supabase database.
- Keep execution logs and handle errors gracefully (timeout, retries, lack of API key) while updating the `SourceManager` metrics.

According to constraints, the **AI Validator**, **Duplicate Checker**, and **AI Match** services will be bypassed in the pipeline for this phase.

---

## 2. Technical Architecture & File Layout

### 2.1. Environment Configuration
- **[.env.example](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/.env.example)** & **[.env.local](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/.env.local)**:
  - Add `EVENTBRITE_API_KEY` variable.

### 2.2. Event Agent Update
- **[EventAgent.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventAgent.js)**:
  - Import `sourceManager` and config.
  - In `execute(context)`:
    1. Fetch configuration for `eventbrite-api` from `sourceManager`.
    2. Check if the source is active. If not active, log and return empty array.
    3. Retrieve the `EVENTBRITE_API_KEY` from `process.env`.
    4. Implement robust HTTP client using native `fetch` with:
       - **Timeout**: Enforce `timeoutMs` limit from the configuration using `AbortController`.
       - **Retries**: Retry requests based on `retryCount` configuration in case of transient errors (5xx, network failures).
    5. Query organizations (`GET /v3/users/me/organizations/`) to obtain an organization ID. If none found, fallback to owned events (`GET /v3/users/me/owned_events/`).
    6. Fetch events (`GET /v3/organizations/{organization_id}/events/` or owned events).
    7. Normalize events into the common `Opportunity` layout:
       - `id`: `eventbrite-${event.id}` (ensures uniqueness)
       - `title`: `event.name.text`
       - `company` / `organization`: Organization name from the API or a fallback.
       - `category`: `'etkinlik'`
       - `source`: `'Eventbrite'`
       - `deadline`: `event.start.local` (date only)
       - `isOnline`: `event.online_event`
       - `location`: If online, `'Uzaktan / Online'`; otherwise, venue name or default.
       - `description`: `event.description.text`
       - `sourceUrl` / `originalUrl`: `event.url`
    8. Update `sourceManager` scan metrics (`updateScanMetrics`) on success or error.
    9. Implement try-catch to log failures, update metrics, and fail/propagate cleanly.

### 2.3. Agent Pipeline Bypassing
- **[AgentRegistry.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AgentRegistry.js)**:
  - Temporarily bypass `AIValidator` and `DuplicateChecker` steps in the pipeline (or conditionally bypass them) to align with: *"Henüz AI Validator, Duplicate Checker ve AI Match çalışmayacak."*
  - Pass crawler output directly to the `DeadlineChecker` and `DatabaseWriter`.

---

## 3. Error Management & Logging
- **Missing API Token**: Log as error, update source scan metrics with error, and fail the run.
- **Request Failure / Timeout**: Catch fetch exceptions, log the detailed error, update source scan metrics with error, retry up to `retryCount` times, and propagate error.
- **Logging**: All logs are captured via the `BaseAgent.log()` function to populate the pipeline execution output visible in the Admin Dashboard.
