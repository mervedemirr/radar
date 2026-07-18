# Phase 10 SPEC: Unified Administrator Panel & Analytics Control Room

## 1. Goal & Context
Enhance the existing administrator area into a unified, high-end "Analytics Control Room" matching the GoingT Bright Youth theme (`#f7faf4`, `#e4f9c4`, `#0b3d3f`). 

The admin dashboard needs to be enriched with concrete metrics requested by the user:
- **Total Student Statistics**: Count of students, active user count (last 24h & 30d), and total unique active participants (students who have actively applied to opportunities).
- **Hackathon Analytics**: Track which hackathons students visited, how many times they visited, and how many are participating (applied), sorted by popularity (most visited first).
- **All Opportunities & Events Management Page**: A dedicated, paginated page/tab to list, search, filter, add, edit, and delete all opportunities (merging the old `AdminPanel` modal features directly into the new dashboard layout for a seamless desk experience).

---

## 2. Design System & Refero Reference Lock
Following the Refero-First UI/UX workflow:
- **Primary Reference**: [Anam.ai](https://refero.design/websites/929) (Screen: `055b7668-9ff5-4fe2-b8fe-ff355321aa94`).
  - *Layout structure*: A solid left navigation sidebar containing tab items, with a wide dashboard section containing cards, tabular grids, filters, and action triggers.
- **Secondary Reference**: [Fernand](https://refero.design/websites/891) (Screen: `6bb83b4e-eabe-48a1-8566-cac60750dd57`).
  - *Metric display*: Large numeric highlight cards with descriptive labels, subtle corner gradients, and icon containers. We will apply these cards in our GoingT light style.
- **Theme Constraints (GoingT Bright Youth)**:
  - Canvas / Background: `--lb-bg` (`#f7faf4`)
  - Accent / Primary Elements: `--lb-bg-lime` (`#e4f9c4`), `--lb-emerald` (`#0fa968`), `--lb-accent` (`#0b3d3f`)
  - Border and Separators: `--lb-stroke` (`rgba(11, 61, 63, 0.10)`)
  - Corners: `--lb-radius-card` (`24px`) for cards, `--lb-radius-pill` (`999px`) for buttons & tabs

---

## 3. Data Schema & Backend Updates (`/api/admin/stats`)
We will expand the payload returned by the `/api/admin/stats` API endpoint.

### New `AdminDashboardDto` Structure:
```typescript
export interface HackathonStatDto {
  id: string;
  title: string;
  company: string;
  visitCount: number;
  participantCount: number;
  savedCount: number;
  isActive: boolean;
}

export interface AdminDashboardDto {
  totalStudents: number;
  activeHackathons: number;
  activeBurs: number;
  activeUsers24h: number;
  totalParticipants: number; // Unique student count who clicked 'applied' on any opp
  hackathonStats: HackathonStatDto[];
  recentSignups: Array<{
    name: string;
    email: string | null;
    lastSeen: string | null;
  }>;
  generatedAt: string;
}
```

### Server Execution Logic:
1. Retrieve all hackathons from `opportunities`.
2. Retrieve all visits from `user_visits`.
3. Retrieve all status rows from `applications`.
4. In JavaScript, aggregate visits and status counts per opportunity ID.
5. Filter by hackathons, calculate participant count (`status = 'applied'`) and saved count (`status = 'saved'` or `'preparing'`).
6. Calculate unique participant count across all categories.

---

## 4. UI Layout & Component Organization (`AdminDashboard.tsx`)
The redesigned `AdminDashboard` will occupy the full view (`currentView === 'admin-dashboard'`). It will sport a left navigation bar/tabs and a main content workspace:

1. **Dashboard Tabs**:
   - **Genel Bakış & Analitik**: Shows the KPI metric cards and student signups list.
   - **Hackathon Ziyaret Analizi**: Lists all hackathons in a structured table showing views, participants, saves, and conversion rates, sorted by view counts.
   - **Tüm Fırsatlar & Yönetim**: Embeds the Opportunity Directory. Allows search, filter, delete, and houses the "Yeni Ekle" form, "AI Parser", and "API Registry" in nested settings tabs.

2. **KPI Metrics Cards**:
   - **Toplam Öğrenci** (Icon: `Users`)
   - **Aktif Katılımcılar** (Icon: `Zap` - Students with `applied` statuses)
   - **Son 24s Aktif** (Icon: `Activity` - users with last seen <= 24h)
   - **Fırsat Havuzu** (Icon: `Database` - count of all opportunities)
