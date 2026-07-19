# Phase 15 SPEC: Provider System Refactoring

## 1. Goal
We want to design and implement a structured **Provider System** that encapsulates API connections, fetching, normalization, validation, database persistence, and lifecycle metrics logging.
All current and future integrations (such as Eventbrite, Meetup, Jooble, Careerjet, and Devpost) must inherit from a common `BaseProvider` interface and share common methods without code duplication.

Specifically:
- New data sources should only be registered by creating a new `Provider`.
- Every Provider must implement and use the following methods:
  - `connect()`
  - `fetch()`
  - `normalize()`
  - `validate()`
  - `save()`
  - `disconnect()`

---

## 2. Technical Architecture & File Layout

### 2.1. Provider Interface / Base Class
We will introduce a base provider class to implement shared capabilities (fetch retry/timeout loops, default validation rules, database writing, metrics updates):
- **[BaseProvider.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/BaseProvider.js)**:
  - `constructor(sourceId, name)`: Initializes properties, logs array, and active state.
  - `connect(context)`: Resolves source configuration from `sourceManager`, loads API credentials, validates activation status, and configures timeout/retry settings.
  - `fetch()`: Abstract method to be implemented by child classes. Exposes helper `fetchWithRetryAndTimeout(url, options)`.
  - `normalize(rawData)`: Abstract method. Maps provider-specific payload to the common `Opportunity` model.
  - `validate(opportunities)`: Checks basic schema requirements (e.g. `title` and `company` presence).
  - `save(opportunities)`: Standardized implementation to upsert opportunities into the Supabase database.
  - `disconnect(isSuccess, hasError)`: Finalizes scan state and updates metrics in `sourceManager`.

### 2.2. Concrete Providers
- **[EventbriteProvider.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventbriteProvider.js)**:
  - Inherits from `BaseProvider`.
  - Implements `fetch()`: Queries Eventbrite organization/events APIs using `fetchWithRetryAndTimeout`.
  - Implements `normalize(rawData)`: Formats Eventbrite data into the standard Radar model structure.

### 2.3. Agent Layer Refactoring
- **[EventAgent.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventAgent.js)**:
  - Replaces all direct fetch logic by instantiating `EventbriteProvider` and running its lifecycle hook pipeline.
  - Returns the validated, saved opportunities from the active providers to fit the current crawler agent execution.

### 2.4. Future Compatibility
- This architecture enables future providers (e.g. `MeetupProvider.js`, `JoobleProvider.js`, `CareerjetProvider.js`) to be implemented simply by extending `BaseProvider`, overriding `fetch()` and `normalize()`, and registering them in their respective crawler agents.

---

## 3. Method Lifecycle Workflow
The Crawler execution pipeline invokes the Provider lifecycle as follows:
```
[Agent.run()] -> [Provider.connect()] -> [Provider.fetch()] -> [Provider.normalize()] -> [Provider.validate()] -> [Provider.save()] -> [Provider.disconnect()]
```
All errors inside this loop are logged, connection metrics are updated, and fallbacks are triggered.
