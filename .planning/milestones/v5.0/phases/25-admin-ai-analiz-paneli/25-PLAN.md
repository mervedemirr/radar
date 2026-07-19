# GSD Phase Plan: Real-time AI Analysis Panel & Tag Editor
**Milestone:** v5.0 | **Phase:** 25-admin-ai-analiz-paneli
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Implementation Strategy
- Declare `customTagInput` state for custom tags input.
- Create `useMemo` hooks for `realTimeAnalysis` (Confidence Score/missing fields), `duplicateRisk` (fuzzy token similarity check against prop opportunities), and `aiMatchReadiness` (GPA/departments/description check).
- Setup tag helpers `handleAddCustomTag` and `handleRemoveSkill`.
- Modify layout grid on the left-hand column to stack the "AI Fırsat Asistanı" card and the "AI Analiz Paneli" card inside a `flex-col` container.
- Rewrite right-hand form's skill section to render active tag badges (with x close buttons), text input for custom entries, and suggestion toggles.
