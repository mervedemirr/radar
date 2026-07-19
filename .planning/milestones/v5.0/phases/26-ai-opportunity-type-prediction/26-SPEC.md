# GSD Phase Spec: AI Opportunity Type Prediction
**Milestone:** v5.0 | **Phase:** 26-ai-opportunity-type-prediction
**Author:** Antigravity (Pair Programming with User)
**Status:** Approved (gsd-plan-phase)

---

## 1. Scope & Requirements
Enable AI prediction of `opportunityType` (e.g. Internship, Scholarship, Job, etc.) alongside Category.

### Categories for Opportunity Type:
- Internship
- Scholarship
- Job
- Event
- Hackathon
- Competition
- Training
- Conference
- Volunteer
- Research

### Rules:
- AI only suggests/predicts; no direct database commits during extraction/prediction.
- Admin must be able to view, select, and edit this value in the form before submission.
- Once submitted, it maps to `opportunityType` inside the `Opportunity` interface and gets written to Supabase `opportunity_type` column.
- Keep other pipelines (AI Match, Validator, Duplicate Checker, Scheduler, Source Manager) unchanged.
