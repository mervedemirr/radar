# Phase 13 E2E UAT: Backend Source Manager System

This document maps scenarios to verify the CRUD and validation mechanisms of the backend Source Manager.

## Test Scenarios

### Scenario 1: Source Registration POST Validation (/api/admin/sources)
1. Trigger a POST request to `http://localhost:3001/api/admin/sources` with body:
   ```json
   {
     "name": "ITU Career Center Feed",
     "category": "staj",
     "type": "api",
     "url": "https://kariyer.itu.edu.tr/api/v1/jobs"
   }
   ```
   and authorization header `x-admin-email = demir.merve5570@gmail.com`.
2. Confirm the response contains status code 200, returning `{ success: true, source: { ... } }`.
3. Try registering a source with a missing field (e.g. no `url`) → confirm status code 400 with message `[SourceManager] Eksik zorunlu alan: 'url'`.
4. Try registering with an invalid category (e.g. `career-fair`) → confirm status code 400 with message `[SourceManager] Geçersiz kategori: 'career-fair'`.

### Scenario 2: Source Status Toggle POST (/api/admin/sources/:id/toggle)
1. Trigger a POST request to `http://localhost:3001/api/admin/sources/kariyer-kapisi-api/toggle` with body:
   ```json
   { "isActive": false }
   ```
   and authorization header.
2. Confirm status code 200 is returned, containing the updated status `{ isActive: false }`.
3. Trigger again with `{ isActive: true }` → confirm it restores back to active.

### Scenario 3: Admin Dashboard Dynamic Sources & Form UI
1. Sign in with the admin email.
2. Go to the "Komuta Merkezi" and select the **Servis & API Bağlantıları** (Registry) tab.
3. Verify that the **API Bağlantı Entegrasyonları** panel renders the registered default sources dynamically.
4. Click on the **Aktif** pill button next to "TÜBİTAK BİDEB" → confirm it changes status label to **Pasif** (with switch state synced on the backend).
5. Fill in the **Yeni Veri Kaynağı Tescili** form:
   - Kaynak Adı: `ODTÜ Kariyer Planlama`
   - Bağlantı URL: `https://kariyeryonlendirme.metu.edu.tr/feed`
   - Kategori select: `Staj`
   - Tip select: `API Entegrasyonu`
   - Sıklık: `120 dk`
6. Click **Kaynağı Tescil Et**.
7. Confirm the success message "Yeni kaynak başarıyla tescil edildi." appears, and "ODTÜ Kariyer Planlama" appears in the active API connections list.
