# Phase 18 SPEC: Duplicate Checker Stage

## 1. Goal
We want to integrate a **Duplicate Checker Stage** into our reusable `OpportunityPipeline`.
This stage must prevent duplicate opportunities from being added to the database by comparing:
- Başlık (Title)
- Şirket (Company)
- Link (originalUrl / sourceUrl)
- Başvuru Tarihi (Deadline)
- Kategori (Category)

The stage will handle:
- **Batch De-duplication**: Pruning duplicates within the currently fetched batch of opportunities.
- **Database De-duplication**: Verifying opportunities against already persisted database opportunities in Supabase.
- **Fuzzy Matching**: Utilizing the Levenshtein distance algorithm to check string similarity of titles and company names (threshold >= 85%).

---

## 2. Technical Architecture & File Layout

### 2.1. New Pipeline Stage
- **[DuplicateCheckStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/DuplicateCheckStage.js)**:
  - Extends `BaseStage`.
  - Implements fuzzy string similarity checks using Levenshtein distance.
  - Queries existing opportunities from Supabase using `db` context.
  - Compares the incoming list, filtering out duplicates based on:
    - Exact match of URL paths.
    - Fuzzy match of title and company name AND exact category and deadline matches.

### 2.2. Agent Pipeline Update
- **[EventAgent.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventAgent.js)**:
  - Registers the new `DuplicateCheckStage` in the `OpportunityPipeline` sequence:
    `SchemaValidationStage -> AIValidatorStage -> DuplicateCheckStage -> DeadlineCheckStage -> DatabaseSaveStage`.

---

## 3. Matching Criteria & Fuzzy Rules
- **Exact URL Match**: If `originalUrl` or `sourceUrl` match exactly, they are marked as duplicates.
- **Fuzzy Text Match**: If Levenshtein string similarity for Title >= 85% AND Company >= 85% AND Category matches AND Deadline matches, they are marked as duplicates.
