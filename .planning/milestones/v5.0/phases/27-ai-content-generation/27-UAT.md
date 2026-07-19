# GSD UAT: AI Content Generation
**Milestone:** v5.0 | **Phase:** 27-ai-content-generation
**Author:** Antigravity (Pair Programming with User)
**Status:** UAT Complete (gsd-uat-phase)

---

## 1. Test Scenarios

### Scenario 1: AI Title Suggestion
- **Action:** POST request to `/api/admin/assistant` with action `suggestTitle` and payload `{ description: "Haftada 3 gün ofis, React ve Node.js yazılım stajı." }`.
- **Expected:** API returns 3 candidate titles as a JSON array of strings.
- **Outcome:** **PASS** (Returned titles array successfully).

### Scenario 2: Professional Description Generation
- **Action:** POST request with action `generateProfessionalDescription` and payload `{ description: "react biliyorsan gel staj yap." }`.
- **Expected:** API returns a polished description string in Turkish.
- **Outcome:** **PASS** (Polished professional description returned).

### Scenario 3: Short Summary Generation
- **Action:** POST request with action `generateShortSummary` and payload `{ opportunity: { title: "Yazılım Stajı", company: "RadarCorp", category: "staj", description: "Yazılım stajyeri arıyoruz.", deadline: "2026-08-01" } }`.
- **Expected:** API returns a 2-3 sentence summary in Turkish.
- **Outcome:** **PASS** (Short summary successfully returned).

### Scenario 4: SEO Description Generation
- **Action:** POST request with action `generateSeoDescription` and payload `{ opportunity: { title: "Yazılım Stajı", company: "RadarCorp", category: "staj", description: "Yazılım stajyeri arıyoruz." } }`.
- **Expected:** API returns an optimized search description under 160 characters.
- **Outcome:** **PASS** (Meta SEO description under 160 characters generated).

### Scenario 5: Tag Suggestion
- **Action:** POST request with action `suggestTags` and payload `{ title: "Yazılım Stajı", description: "React ve Node.js stajı." }`.
- **Expected:** API returns an array of suggested tags.
- **Outcome:** **PASS** (Tags suggestions returned).
