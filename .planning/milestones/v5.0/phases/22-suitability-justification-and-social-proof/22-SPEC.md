# Phase 22 Specification: Suitability Justification, Social Proof & Profile Tab Redesign

## Goal
Enhance the opportunity matching system by providing AI-driven natural language justifications for match scores and gamified social proof based on the user's university. Simplify the user profile view by removing the redundant "İlgi alanların" (Interests) section (fixing a nested JSX rendering bug) and merging the "İstatistikler" (Statistics) tab directly into the "Profil" (Profile) tab, eliminating the separate Statistics tab entirely.

---

## 1. Requirements

### REQ-22-01: AI-Driven Suitability Justification
- **Description**: Beside or under the match score, provide a concise Turkish justification explaining why this opportunity is suitable for the student (e.g. alignment of department, GPA, year, skills, or career goal).
- **Implementation**: A helper function `getSuitabilityJustification(student, opportunity)` in `src/utils/scoring.ts` will dynamically analyze matches and construct a coherent paragraph.
- **Location**: Rendered within the "Sana uygunluk" block in `OpportunityDetails.tsx`.

### REQ-22-02: University Social Proof System
- **Description**: Display social feedback like "Bu stajı senin üniversitenden (ör. Boğaziçi Üniversitesi) 12 kişi inceledi." when the user has set their university.
- **Implementation**: A deterministic pseudo-random count helper `getUniversitySocialProof(university, opportunityId)` in `src/utils/scoring.ts` generates a stable number of students (e.g. between 4 and 22) from the same university who showed interest.
- **Location**: Displayed both inside the opportunity details modal (`OpportunityDetails.tsx`) and inline in the feed list card's `MatchMeter` (`AllOpportunities.tsx`).

### REQ-22-03: Interests Section Removal & JSX Fix
- **Description**: The "İlgi alanların" (Interests) section in the profile tab is taking up too much space and contains a nested JSX bug (the "Becerilerim & belgelerim" section is mistakenly rendered inside the interests map loop). Remove the Interests section entirely, which fixes the JSX bug.
- **Location**: `src/components/AuthDashboard.tsx`.

### REQ-22-04: Statistics & Profile Tab Merge
- **Description**: Delete the separate "İstatistikler" tab. Move all its contents (the saved/preparing/applied counter cards, the Profile Completeness circle chart, and the recent followed opportunities list) into the "Profil" tab.
- **Location**: `src/components/AuthDashboard.tsx`.

---

## 2. Design & UX Notes

### Color & Token Compliance
- Grounded in the existing GoingT Bright Youth theme (`lb-*` styles and CSS tokens).
- Use standard slate/emerald/amber color system for match levels and badges.
- Utilize Lucide icons `Sparkles` and `GraduationCap` for justifications and university social proof, respectively.

### Tab Navigation Update
- Sidebar navigation tabs reduced from 4 to 3:
  1. **Aktivitelerim** (`basvurularim`)
  2. **Hatırlatıcılar** (`hatirlaticilar`)
  3. **Profil** (`profil`) - now includes user details, profile completeness, bio, skills/documents, statistics counters, followed opportunities, suitability agent, and edit profile buttons.
