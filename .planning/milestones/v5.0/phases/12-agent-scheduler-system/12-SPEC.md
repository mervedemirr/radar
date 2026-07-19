# Phase 12 SPEC: Scalable Backend Agent Scheduler

## 1. Goal
We want to develop a robust and extensible background scheduler system for the backend Agent services.
The default schedule requires that the registered agents run automatically **only** at the hours: **12:00, 15:00, and 18:00**. Outside of these exact hours, agents must not trigger automatically.
The scheduler must be designed in an extensible manner so that different agents can be configured with distinct schedules (e.g. interval-based or other specific hour arrays) in the future.

---

## 2. Technical Architecture & File Layout
A new scheduling class will be added to the agents folder:
- **[AgentScheduler.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AgentScheduler.js)**:
  - Exposes `addTask(key, scheduleConfig)` where `scheduleConfig` has schema `{ type: 'hours' | 'interval', value: any }`.
  - Exposes `start()` and `stop()` lifecycle methods.
  - Implements a `tick()` function that checks every minute.
  - Restricts execution using date verification checks to prevent double execution in the same minute window.
  - Exposes query methods to output active tasks and last/next execution states.
- Expose `AgentScheduler` through **[agents/index.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/index.js)**.

---

## 3. Express Server Boot Wireup
In **[server.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/server.js)**:
- Import `AgentScheduler` from agents.
- Initialize the scheduler instance at startup, passing the registry and Supabase admin client.
- Register tasks: `'staj'`, `'burs'`, `'hackathon'`, `'etkinlik'` with schedule `{ type: 'hours', value: [12, 15, 18] }`.
- Start the scheduler service on boot.
- Register GET route `/api/admin/scheduler-status` to return active configurations, last run timestamps, and next run estimations for dashboard rendering.
