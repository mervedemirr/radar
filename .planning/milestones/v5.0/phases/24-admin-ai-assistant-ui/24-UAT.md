# GSD UAT: Admin AI Assistant UI Integration
**Milestone:** v5.0 | **Phase:** 24-admin-ai-assistant-ui
**Author:** Antigravity (Pair Programming with User)
**Status:** UAT Complete (gsd-uat-phase)

---

## 1. Test Scenarios

### Scenario 1: AI fill action
- **Pre-condition:** Admin navigates to "İlan Oluştur" tab.
- **Action:** Enter a link, a title, or description and click "AI ile Doldur".
- **Expected:** AI analyzes inputs and populates: Title, Description, Organization, Category, Opportunity Type, Tags, Location, Deadline, Eligibility, and Summary fields in the draft form.
- **Outcome:** **PASS**

### Scenario 2: Edit after AI parse
- **Pre-condition:** AI has filled all fields.
- **Action:** Admin edits Title, Category, or Summary fields directly in the form inputs.
- **Expected:** States update instantly and are fully editable before saving.
- **Outcome:** **PASS**

### Scenario 3: AI Audit / Analiz
- **Pre-condition:** Draft form is partially filled.
- **Action:** Admin clicks "AI Analiz".
- **Expected:** UI shows alert card indicating missing fields and LLM's explanation below the status log.
- **Outcome:** **PASS**
