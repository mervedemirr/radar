# GSD Phase Spec: Real-time AI Analysis Panel & Tag Editor
**Milestone:** v5.0 | **Phase:** 25-admin-ai-analiz-paneli
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Scope & Requirements
Create a real-time **AI Analiz Paneli** inside the Admin "Yeni Fırsat" layout. 

### Metrics Displayed:
- **Kategori:** Selected category.
- **Güven Skoru:** 0-100% confidence calculated locally on draft completeness.
- **Eksik Alanlar:** List of empty mandatory/suggested criteria.
- **Etiket Sayısı:** Number of active technology skill tags.
- **Duplicate Riski:** Real-time similarity check against database opportunities.
- **AI Match Hazırlığı:** Checklist verifying GPA limit, departments, skill tags, and description detail.

### Interactive Actions:
- **AI ile İyileştir:** Prompt updated to strictly focus on professionalizing language and fixing typo/spelling errors.
- **AI Etiket Oluştur:** Generate tags from current fields.
- **Editable Tags:** Selected tags rendered with close "x" buttons for instant removal. An inline text input allows adding custom tags, and popular suggestion buttons toggle inclusion.
