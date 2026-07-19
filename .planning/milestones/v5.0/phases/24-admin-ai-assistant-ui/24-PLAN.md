# GSD Phase Plan: Admin AI Assistant UI Integration
**Milestone:** v5.0 | **Phase:** 24-admin-ai-assistant-ui
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Execution Steps
- Add React state hooks for new opportunity fields: `originalUrl`, `organization`, `summary`, `isOnline`, `requiredDepartments`, `aiAnalysisResult` in `AdminDashboard.tsx`.
- Create helper handlers `handleAiFill`, `handleAiImprove`, `handleAiTags`, `handleAiAnalyze` querying `/api/admin/assistant`.
- Integrate fields in the submit callback `handleSubmitAdd` to pass them to `onAddOpportunity`.
- Update imports from `lucide-react` to fetch new icons (`FileText`, `Tag`).
- Modify layout grid inside the `add_opportunity` tab to render the inputs for URL and rawText on the left, and additional form fields (Organization, isOnline, URL, requiredDepartments, Summary) in the draft form on the right.
- Ensure responsive spacing (`grid-cols-1 xl:grid-cols-2` etc.).
