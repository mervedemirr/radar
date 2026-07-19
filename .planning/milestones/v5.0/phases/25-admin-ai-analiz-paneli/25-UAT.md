# GSD UAT: Real-time AI Analysis Panel & Tag Editor
**Milestone:** v5.0 | **Phase:** 25-admin-ai-analiz-paneli
**Author:** Antigravity (Pair Programming with User)
**Status:** UAT Complete (gsd-uat-phase)

---

## 1. Test Scenarios

### Scenario 1: Real-time update checks
- **Action:** Open form, type title "Akbank", select category.
- **Expected:** Kategori updates instantly, confidence score adjusts, missing fields decreases.
- **Outcome:** **PASS**

### Scenario 2: Editable tags
- **Action:** Click x on a selected tag. Enter custom tag "go" and press "+ Ekle".
- **Expected:** Tag is deleted/added instantly. "Etiket Sayısı" updates in the analysis card.
- **Outcome:** **PASS**

### Scenario 3: Duplicate risk alert
- **Action:** Type an existing title and company (e.g. from prop opportunities).
- **Expected:** Duplicate risk warning updates to Medium/High with normalized overlap ratio.
- **Outcome:** **PASS**
