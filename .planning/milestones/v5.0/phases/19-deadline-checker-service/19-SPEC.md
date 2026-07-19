# Phase 19 SPEC: Deadline Checker Service

## 1. Goal
We want to implement a daily **Deadline Checker Service** that scans the remote database to detect expired opportunities, updates their status, hides them from student users, and lists them as "Expired" on the Admin Panel.

---

## 2. Technical Architecture & File Layout

### 2.1. Standalone Database Cleaner Agent
- **[DeadlineChecker.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/DeadlineChecker.js)**:
  - Extends `BaseAgent`.
  - When triggered as a standalone task:
    - Queries the database for all active opportunities (`is_active = true`).
    - Filters opportunities whose deadline has passed (comparing `YYYY-MM-DD` date structures).
    - Sets `status = 'expired'` and `is_active = false`.
    - Updates records in Supabase (with fallback checking in case the `status` column has not been added to the remote schema yet).
  - Maintains legacy list filtering for pipeline stages.

### 2.2. Scheduler & Registry Update
- **[AgentRegistry.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AgentRegistry.js)**:
  - Adds special routing for `'deadline-checker'` runs in `runPipeline()`, skipping normal validation, duplicates, and writing filters.
- **[server.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/server.js)**:
  - Schedules `deadline-checker` to run daily at 00:00:
    `scheduler.addTask('deadline-checker', { type: 'hours', value: [0] });`
  - Modifies `GET /api/opportunities` to accept query param `include_inactive=true`, returning inactive/expired records if present.

### 2.3. Frontend Integration
- **[src/lib/serverApi.ts](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/lib/serverApi.ts)**:
  - Updates `fetchOpportunitiesRemote(includeInactive)` to append `include_inactive=true` to the URL.
- **[src/App.tsx](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/App.tsx)**:
  - Triggers `fetchOpportunitiesRemote(isAdminUser)` to load all opportunities for the administrator panel.
- **[src/components/AdminDashboard.tsx](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/components/AdminDashboard.tsx)**:
  - Adds a new "Durum" (Status) column to the opportunities list displaying the status pill:
    - **Expired**: if deadline is in the past.
    - **Onay Bekliyor**: if `isActive` is false.
    - **Aktif**: if active and in date.
