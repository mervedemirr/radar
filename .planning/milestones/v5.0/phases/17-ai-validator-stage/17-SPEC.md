# Phase 17 SPEC: AI Validator Pipeline Stage

## 1. Goal
We want to integrate an AI-powered validation stage (**AI Validator Stage**) into our `OpportunityPipeline`.
Every opportunity processed by the pipeline will undergo a set of automated checks powered by Gemini (or a rule-based fallback model):
- Is it a real job/opportunity? (Gerçek ilan mı?)
- Is it spam? (Spam mi?)
- Is the category correct? (Kategori doğru mu?)
- Has the deadline passed? (Son başvuru tarihi geçmiş mi?)
- Is the description sufficient? (Açıklama yeterli mi?)
- Is the link working/valid? (Link çalışıyor mu?)

Based on these checks, each opportunity receives a **Confidence Score** (0-100%).
- If the confidence score is **below 90%**, it must be sent to **Admin Approval** (saved as inactive: `is_active = false` / `isActive = false`).
- If the confidence score is **90% or above**, it is **automatically published** (saved as active: `is_active = true` / `isActive = true`).

---

## 2. Technical Architecture & File Layout

### 2.1. New Pipeline Stage
- **[AIValidatorStage.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/AIValidatorStage.js)**:
  - Extends `BaseStage`.
  - Parses input opportunity parameters.
  - Queries `gemini-2.0-flash` with a JSON-mode structured prompt evaluating the six validation criteria.
  - Sets a fallback rule-based analyzer in case of missing credentials or network issues.
  - Computes the target confidence and sets the visibility flag `isActive = confidenceScore >= 90`.
  - Appends structural validation breakdown details to `aiBrief`.

### 2.2. Agent Pipeline Update
- **[EventAgent.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/EventAgent.js)**:
  - Registers the new `AIValidatorStage` in the `OpportunityPipeline` right after `SchemaValidationStage`.
  - New execution sequence: `SchemaValidationStage -> AIValidatorStage -> DeadlineCheckStage -> DatabaseSaveStage`.

---

## 3. Validation Criteria Detail
1. **isReal**: Verify if the title, company, and location look like a standard, genuine vacancy.
2. **isSpam**: Filter out marketing ads, unrelated links, casino promos, or clickbaits.
3. **isCategoryCorrect**: Cross-check content description against the selected classification (e.g. staj, burs, etkinlik, hackathon).
4. **isDeadlinePassed**: Validate if target date exceeds current system time.
5. **isDescriptionSufficient**: Confirm if content includes enough eligibility info.
6. **isLinkWorking**: Verify URL syntax and formatting.
