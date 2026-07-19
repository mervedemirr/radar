# Phase 21 SPEC: Notification Engine

## 1. Goal
We want to implement a **Notification Engine** that automatically generates notifications for users when a new opportunity is saved and their compatibility/match score is **80% or above**.

The engine must support extensible channels:
- **In-App**: Persists notifications to the database.
- **Mail**: Placeholder dispatcher (extensible for Mailgun/Nodemailer).
- **Push**: Placeholder dispatcher (extensible for Firebase Push Notifications).

Only the **In-App** channel will be active initially.

---

## 2. Technical Architecture & File Layout

### 2.1. Extensible Notification Engine
- **[NotificationEngine.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/NotificationEngine.js)**:
  - Dispatches message payloads through the `sendNotification(db, { clerkUserId, title, message, channels })` route.
  - Implements the `sendInApp()` method which writes in-app notifications to the `notifications` database table.
  - Implements log-only placeholder hooks for `sendMail()` and `sendPush()`.

### 2.2. Eşleştirme Tetikleyicisi (Trigger Hook)
- **[AIMatchEngine.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AIMatchEngine.js)**:
  - Hooks into the end of matchmaking.
  - If a user's match score is `>= 80`, it dynamically imports `NotificationEngine` and calls `sendNotification` with `channels: ['in-app']`.

### 2.3. Server API Enhancements
- **[server.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/server.js)**:
  - Exposes `GET /api/notifications` returning active user notifications.
  - Exposes `POST /api/notifications/:id/read` allowing marking a notification as read.

### 2.4. Database Migration
- **[20260718c_add_notifications_table.sql](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/supabase/migrations/20260718c_add_notifications_table.sql)**:
  - Sets up the `notifications` table containing columns: `id`, `clerk_user_id`, `title`, `message`, `type`, `is_read`, `created_at`.
  - Enables Row Level Security (RLS) policies.
