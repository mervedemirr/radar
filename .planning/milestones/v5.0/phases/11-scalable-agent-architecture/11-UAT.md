# Phase 11 E2E UAT: Scalable Backend Agent/Worker Architecture

This document maps the scenarios to verify the correct operation of the backend Agent/Worker pipelines and their dashboard integrations.

## Test Scenarios

### Scenario 1: POST Trigger Verification (/api/admin/run-agent)
1. Trigger a POST request to `http://localhost:3001/api/admin/run-agent` with body:
   ```json
   { "category": "staj" }
   ```
   and header `x-admin-email = demir.merve5570@gmail.com`.
2. Confirm the response contains status code 200 and a JSON body returning `result` with counts and log entries.
3. Trigger the request without the header → confirm a status code of 403.
4. Trigger the request with an invalid category (e.g. `invalid-cat`) → confirm status code 400.

### Scenario 2: Interactive Console Trigger (Admin Dashboard)
1. Sign in with the admin email: `demir.merve5570@gmail.com`.
2. Go to the "Komuta Merkezi" and select the **Servis & API Bağlantıları** (Registry) tab.
3. Verify that the **Ajan Çalıştırma Masası** panel is rendered under the header.
4. Click **Internship Agent Çalıştır**.
5. Observe the execution logs terminal pops up, showing the stages of the pipeline:
   - `[PIPELINE] 'STAJ' ajan zinciri tetikleniyor...`
   - `[Internship Crawler Agent] 'staj' kategorisi için veri toplama işlemi simüle ediliyor...`
   - `[AI Validator Agent] 2 adet ilan doğrulanıyor...`
   - `[Duplicate Checker Agent] Tekilleştirme kontrolü başlatıldı.`
   - `[Deadline Checker Agent] Tarih denetimi başlatıldı.`
   - `[Database Writer Agent] Veritabanına yazma işlemi başlatıldı.`
6. Confirm the logs render in green monospace text inside the terminal workspace.
7. Click the **Temizle** button → confirm the terminal logs container closes.
