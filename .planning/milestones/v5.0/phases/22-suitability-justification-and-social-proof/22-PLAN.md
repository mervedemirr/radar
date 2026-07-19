# Phase 22 Plan: Suitability Justification, Social Proof & Profile Tab Redesign

## Tasks

### Task 1: Update Scoring Utilities (`src/utils/scoring.ts`)
- Implement `getSuitabilityJustification(student, opportunity)` to analyze match criteria (department, GPA, grade, skills, career goal) and build a short Turkish justification paragraph.
- Implement `getUniversitySocialProof(university, opportunityId)` to generate a stable, deterministic user count (between 4 and 22) for students from the same university who viewed the opportunity.

### Task 2: Enhance Opportunity Details modal (`src/components/OpportunityDetails.tsx`)
- Import `getSuitabilityJustification` and `getUniversitySocialProof` from `../utils/scoring`.
- Import `Sparkles` icon from `lucide-react` (if not already imported).
- Display the justification and university social proof in a clean sub-panel under the "Sana uygunluk" block.

### Task 3: Enhance Feed Cards (`src/components/AllOpportunities.tsx`)
- Import `getUniversitySocialProof` from `../utils/scoring` and `GraduationCap` from `lucide-react`.
- Pass `student` and `opportunity` to `MatchMeter`.
- Inside `MatchMeter`, render the university social proof if available.

### Task 4: Redesign Profile Page & Clean Up Tabs (`src/components/AuthDashboard.tsx`)
- Remove `istatistikler` from the `DashTab` type, `TABS` configuration, and `tabSubtitle` records.
- Remove "İlgi alanların" (Interests) section in the profile tab, fixing the nested JSX rendering bug.
- Merge the statistics components (status count cards, profile completeness circle, and followed opportunities list) into the Profil tab container.

### Task 5: Verify Build & Execution
- Run `npm run build` to verify there are no compilation or typescript errors.
