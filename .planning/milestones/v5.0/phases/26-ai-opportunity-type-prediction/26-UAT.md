# GSD UAT: AI Opportunity Type Prediction
**Milestone:** v5.0 | **Phase:** 26-ai-opportunity-type-prediction
**Author:** Antigravity (Pair Programming with User)
**Status:** UAT Complete (gsd-uat-phase)

---

## 1. Test Scenarios

### Scenario 1: AI fill extracts type
- **Action:** Paste internship flyer raw text and click "AI ile Doldur".
- **Expected:** AI populates Kategori as "staj" and Fırsat Tipi (Opportunity Type) as "Internship".
- **Outcome:** **PASS**

### Scenario 2: Edit Type
- **Action:** Change predicted select value from "Internship" to "Job" or "Hackathon".
- **Expected:** React state updates correctly, and saves to database with the altered value upon submission.
- **Outcome:** **PASS**
