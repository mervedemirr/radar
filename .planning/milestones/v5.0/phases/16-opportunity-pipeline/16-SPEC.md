# Phase 16 SPEC: Reusable Opportunity Pipeline

## 1. Goal
We want to establish a decoupled, highly reusable **Opportunity Pipeline** architecture that manages the processing flow of crawled opportunities.
Under this design, each Provider is solely responsible for:
- Connecting and loading configurations (`connect`)
- Querying and retrieving raw data (`fetch`)
- Mapping and returning standard models (`normalize`)
- Updating execution metrics (`disconnect`)

Once normalized opportunities are produced, they are pushed into the **Opportunity Pipeline**.
The pipeline runs them through sequential stages (such as validation, deadline checks, and database persistence).
This architecture must be modular, allowing developers to easily register or plug in AI validation, duplicate checking, and matching stages in the future.

---

## 2. Technical Architecture & File Layout

### 2.1. Pipeline Core
- **[OpportunityPipeline.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/OpportunityPipeline.js)**:
  - Class `OpportunityPipeline` managing a list of `stages`.
  - Exposes `addStage(stage)` and `execute(opportunities, context)`.
  - Runs opportunities through the registered stages sequentially.

### 2.2. Pipeline Stages
We will create structured stages extending a common `BaseStage` interface:
- **[BaseStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/BaseStage.js)**:
  - Shared base class for pipeline steps containing `name` and abstract `execute(opportunities, context)`.
- **[SchemaValidationStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/SchemaValidationStage.js)**:
  - Validates basic constraints (such as `title` and `company` presence).
- **[DatabaseSaveStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/DatabaseSaveStage.js)**:
  - Handles batch upserting into the Supabase database.
- **[DeadlineCheckStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/DeadlineCheckStage.js)**:
  - Standard date validation (filtering out expired events).

### 2.3. Provider Refactoring
- **[BaseProvider.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/BaseProvider.js)**:
  - Remove direct database saving (`save`) and validation (`validate`) logic from the base provider, letting the pipeline govern these tasks.
- **[EventAgent.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventAgent.js)**:
  - Drives the refactored workflow:
    1. Runs `provider.connect(context)`.
    2. Runs `provider.fetch()`.
    3. Runs `provider.normalize(rawData)`.
    4. Triggers the `OpportunityPipeline` to validate, check deadlines, and save the data.
    5. Runs `provider.disconnect()`.

---

## 3. Data Processing Flow Diagram
```
[Provider.fetch()] -> [Provider.normalize()]
                          │
                          ▼  (Opportunity list)
             [OpportunityPipeline.execute()]
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
  [SchemaValidationStage]     [DeadlineCheckStage]
            │                           │
            └─────────────┬─────────────┘
                          ▼
                 [DatabaseSaveStage]
                          │
                          ▼
                  (Supabase Table)
```
In the future, new AI stages (e.g. `AIValidationStage`, `DuplicateCheckerStage`) can be plugged into the pipeline list without editing the provider or agent scripts.
