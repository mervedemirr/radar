# GSD Phase Spec: Admin AI Assistant UI Integration
**Milestone:** v5.0 | **Phase:** 24-admin-ai-assistant-ui
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Scope & Requirements
Integrate the AI Opportunity Assistant panel into the "Yeni Fırsat" (Add Opportunity) form layout inside the `AdminDashboard` component.

### Inputs:
- Admin can type a Link (`originalUrl`), a Title (`title`), and a Description (`description` / `rawText`) in the assistant panel.

### Actions:
- **AI ile Doldur:** Parses the inputs, calls the backend assistant API, and automatically populates:
  - Title
  - Description
  - Organization
  - Category
  - Opportunity Type (isOnline)
  - Tags (requiredSkills)
  - Location (location)
  - Deadline (deadline)
  - Eligibility (minGPA / requiredDepartments)
  - Summary (summary)
- **AI ile İyileştir:** Re-writes description with Gemini.
- **AI Etiket Oluştur:** Generates skill tags based on current title & description.
- **AI Analiz:** Performs audit for missing fields and logs explanation.

---

## 2. UI/UX Rules
- Grounded in Refero screen designs (Elementor Virtual Assistant sidebar & Claude chat layout).
- Responsive layout using Tailwind CSS grid system.
- Standard GoingT design token variables used for border and text.
- No direct database writes upon parsing; inputs remain editable in the draft form before the final "Save" button is clicked.
