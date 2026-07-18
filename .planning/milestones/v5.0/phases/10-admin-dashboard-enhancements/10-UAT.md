# Phase 10 E2E UAT: Unified Administrator Panel & Analytics Control Room

This document lists the User Acceptance Testing (UAT) scenarios designed to verify the correct operation of the administrator control room.

## Test Scenarios

### Scenario 1: Authentication Guard & Control Room Entry
1. Sign in with the admin email: `demir.merve5570@gmail.com`.
2. Observe that the "Komuta Merkezi" link is visible on the navbar.
3. Click "Komuta Merkezi" → verify redirection to `admin-dashboard` view.
4. Verify the top header displays "Yönetici" badge and user email `demir.merve5570@gmail.com`.
5. Sign in with a non-admin account → verify that the "Komuta Merkezi" link is hidden, and attempting to directly load the view redirects home.

### Scenario 2: Overview & Growth Metrics Tab
1. Open the **Genel Bakış & Analitik** tab.
2. Confirm the four metric cards render:
   - **Toplam Öğrenci**: Total students count.
   - **Aktif Katılımcılar**: Unique students who applied.
   - **Son 24s Aktif**: Count of users active in the last 24 hours.
   - **Toplam Fırsat Havuzu**: Number of opportunities.
3. Confirm the **Son Öğrenci Aktiviteleri** table lists recent users and their last seen times.

### Scenario 3: Hackathon analytics & Visits Report
1. Select the **Hackathon Analizi** tab.
2. Observe the hackathon reports list.
3. Check the views, participant applications, saved counts, and the computed **Başvuru Dönüşüm Oranı** (`applied / visits %`).
4. Ensure the hackathons are sorted by popularity (visit counts) descending.

### Scenario 4: Opportunity Management Desk & Directory
1. Select the **Fırsat Yönetim Masası** tab.
2. Verify the list displays opportunities with paging controls if there are more than 8.
3. Enter search terms in the search bar → verify results filter dynamically.
4. Click on category chips (e.g. `Staj`, `Burs`) → verify records match the category.
5. Click the trash icon next to a test opportunity → confirm deleting it removes it from the list.

### Scenario 5: Manual Opportunity and AI Parser Wizard
1. Select the **Yeni İlan Ekle & AI Parse** tab.
2. Test manual addition:
   - Fill in Title, Company, select a Category, set a Deadline, GNO constraint, difficulty, and skills.
   - Click "Fırsatı Kaydet ve Yayınla" → confirm redirects to opportunities and a success message appears.
3. Test AI Parser:
   - Paste a raw text listing in the NLP text box.
   - Click "İlandan Taslak Oluştur" → wait 1.2s → verify fields are populated dynamically.
   - Review and save the opportunity.

### Scenario 6: API Registry and Server Snapshots
1. Click the **API Registry & Agent** tab.
2. Observe status badges for various external feeds (healthy, degraded, warning).
3. Review scheduling metrics and sync cadences.
