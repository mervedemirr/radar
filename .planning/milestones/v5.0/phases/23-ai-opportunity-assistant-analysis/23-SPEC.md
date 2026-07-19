# GSD Phase Spec: AI Opportunity Assistant Integration Analysis
**Milestone:** v5.0 | **Phase:** 23-ai-opportunity-assistant-analysis
**Author:** Antigravity (Pair Programming with User)
**Status:** Under Discussion (gsd-discuss-phase)

---

## 1. Mevcut AI Pipeline Analizi & Korunacak Yapılar
"Fırsat Kaçırma Radarı" platformunun arka plan veri işleme, doğrulama ve puanlama yetenekleri, modüler bir agent yapısı üzerinden yürütülmektedir. Planlanan **AI Opportunity Assistant (AI Fırsat Asistanı)**, aşağıdaki mevcut yapıların API'ları ve durumlarıyla entegre olarak çalışacaktır:

1. **Opportunity Pipeline (`OpportunityPipeline.js` & `AgentRegistry.js`)**:
   - **Görevi:** Kaynaklardan çekilen verileri sırasıyla şema doğrulama, yapay zeka denetimi, tekilleştirme, son tarih kontrolü ve veritabanına yazma aşamalarından geçirir.
   - **Entegrasyon Noktası:** AI Assistant, pipeline çalıştırma loglarını (`pipelineLogs`) okuyup analiz edebilmeli ve adminin talebi doğrultusunda (`runPipeline`) manuel tetikleme yapabilmelidir.

2. **AI Match Engine (`AIMatchEngine.js`)**:
   - **Görevi:** Yeni fırsatları öğrenci profilleriyle (bölüm, beceriler, sınıf, GNO, CV, vb.) karşılaştırıp `%0-100` arası uyumluluk skoru ve Türkçe gerekçe üretir.
   - **Entegrasyon Noktası:** AI Assistant, belirli bir ilan için en uygun öğrencileri ("Bu ilana en uygun 3 adayı listele") veya belirli bir öğrenci için en kritik ilanları eşleştirme skorlarına bakarak raporlayabilmelidir.

3. **AI Validator (`AIValidatorStage.js` & `AIValidator.js`)**:
   - **Görevi:** İlanların gerçeklik durumunu, spam içerip içermediğini ve kategori doğruluğunu Gemini API kullanarak denetler. Güven skoru `%90` altındaki ilanların `isActive` durumunu `false` yaparak admin onayına gönderir.
   - **Entegrasyon Noktası:** AI Assistant, adminin onayını bekleyen fırsatları (`isActive = false`) listelemeli, adminin asistanla konuşarak ilanları düzenlemesine veya doğrudan onaylamasına (`isActive = true`) izin vermelidir.

4. **Duplicate Checker (`DuplicateCheckStage.js` & `DuplicateChecker.js`)**:
   - **Görevi:** Levenshtein distance tabanlı bulanık (fuzzy) arama ile başlık, şirket ve tarih benzerliklerine göre mükerrer ilanları eler.
   - **Entegrasyon Noktası:** AI Assistant, tekilleştirme sürecindeki istatistikleri sunabilir ve elenen mükerrer ilanların dökümünü çıkarabilir.

5. **Scheduler (`AgentScheduler.js`)**:
   - **Görevi:** Ajanların günde 3 kez (12:00, 15:00, 18:00) otomatik taranmasını ve her gün 00:00'da son tarih kontrolü (`deadline-checker`) yapılmasını sağlar.
   - **Entegrasyon Noktası:** AI Assistant, zamanlayıcının durumunu (`scheduler.getStatusList()`) kontrol edip admin ile paylaşabilmelidir ("Staj ajanı bir sonraki taramayı saat kaçta yapacak?").

6. **Source Manager (`SourceManager.js`)**:
   - **Görevi:** Eventbrite, Meetup, Jooble gibi platform kaynaklarının aktiflik, öncelik ve zamanlama detaylarını yönetir.
   - **Entegrasyon Noktası:** AI Assistant, admin komutuyla kaynakları pasifleştirebilmeli veya aktif edebilmelidir ("Jooble kaynağını durdur").

---

## 2. AI Opportunity Assistant İçin Kullanılacak Servisler
Yönetici Paneline (Admin Panel) eklenecek olan AI Opportunity Assistant'ın çalışabilmesi için backend ve frontend katmanlarında kullanılacak servislerin dağılımı aşağıdaki gibidir:

### A. Backend Servisleri (API & Kontrol Katmanı)
Asistanın zeki bir co-pilot gibi davranabilmesi için sistem kaynaklerine erişimi olan yeni servisler ve uç noktalar (endpoints) planlanmıştır:

1. **Admin Assistant Chat API Router (`server.js` uzantısı)**:
   - **Endpoint:** `/api/admin/assistant/chat` (POST)
   - **Görevi:** Admin panelindeki chat arayüzünden gelen mesajları karşılar, Clerk session yetkisini denetler (`x-admin-email` admin doğrulaması) ve Gemini API'a istek atar.

2. **Yapay Zeka Servisi (`@google/genai` - Gemini 2.0 Flash)**:
   - **Görevi:** Doğal dil işleme motoru olarak kullanılacaktır. Hızlı yanıt süresi ve JSON modu desteği nedeniyle mevcut projede kurulu olan `gemini-2.0-flash` modeli tercih edilecektir.
   - **Sistem Yönergesi (System Instructions):** Model, sistem yöneticisine yardımcı olan bir operasyon asistanı olarak yapılandırılacaktır.

3. **Veri ve Durum Sağlayıcı Servis (Context Retrieval Service)**:
   - **Görevi:** Gemini modeline platformun anlık durumunu bildirmek için gereken bilgileri toplar:
     - Onay bekleyen pasif ilanlar (`opportunities` tablosundan `is_active = false` filtrelemesi).
     - Zamanlayıcı durumu (`AgentScheduler.getStatusList()`).
     - Telemetry metrikleri (hata sayıları, son çalışma süreleri).
     - Kaynak listesi (`sourceManager.getSources()`).
   - Bu veriler prompt içerisine "Sistem Durumu" olarak beslenecektir.

4. **Eylem Tetikleyici Araçlar (Gemini Tool Calling / Function Execution)**:
   - **Görevi:** Asistanın konuşma esnasında doğrudan sistemde işlem yapabilmesini sağlar. Gemini'ye tanımlanacak fonksiyon şemaları şunlardır:
     - `triggerAgentPipeline(category)`: İlgili kategorinin ajanını tetikler (`registry.runPipeline` çağrısı).
     - `toggleDataSource(sourceId, isActive)`: Veri kaynağını aktif/pasif yapar (`sourceManager.toggleSource` çağrısı).
     - `approveOpportunity(oppId)`: Onay bekleyen ilanı onaylar (`is_active = true` ve `isActive = true` günceller).
     - `deleteOpportunity(oppId)`: İlanı havuzdan siler.

---

### B. Frontend Servisleri & UI/UX Tasarım İlkeleri
Admin Panelinde asistanın yer alacağı katmanın tasarımı Refero standartlarına göre şekillendirilmiştir:

1. **Refero UI/UX İlham Kaynağı ve Grounding:**
   - **Elementor Virtual Assistant Sidebar Modeli (Screen: 9ff262f0-61db-45b4-9b47-ee04317469c1):**
     - Dashboard'un sağ tarafında açılır-kapanır (sliding overlay/drawer) bir asistan paneli konumlandırılacaktır. Bu sayede sol ve orta alandaki veri listeleri (Ilan havuzu, API Registry) asistan açıkken de izlenebilir.
   - **Claude-like Chat Workspace (Screen: 5920e683-58ce-420a-ac4a-c1f5543269c4):**
     - Temiz kart tasarımları, koyu-gri/teal tonlarında mesaj balonları, kopyalama butonları ve sohbet geçmişinin listelendiği minimal bir geçmiş alanı sunulacaktır.
   - **Hızlı Komut Chip'leri (Quick Action Chips):**
     - Chat kutusunun üzerinde yer alan hızlı butonlar (Örn: "Onay Bekleyenler", "Ajanları Raporla", "Sistem Sağlığı").

2. **Styling & Animasyon (Tailwind v4 & Motion):**
   - Panel zemin rengi olarak `--lb-slate-900` ve aksan rengi olarak `lime-green` (Radar marka rengi) kullanılacaktır.
   - Panel açılış-kapanışında donanım hızlandırmalı transform/opacity geçişleri (Motion `layout` ve `animate`) kullanılacaktır.

---

## 3. Önerilen GSD İş Listesi ve Faz Planlaması
Bu projenin hayata geçirilmesi için GSD metodolojisine uygun sonraki adımlar şunlardır:

- [ ] **Phase 24 - Specification & API Design:** `/api/admin/assistant/chat` endpoint şemalarının ve Gemini Function Calling tanımlarının SPEC dosyasına yazılması.
- [ ] **Phase 25 - Backend Implementation:** API rotasının yazılması, Gemini entegrasyonu ve veritabanı eylem bağlayıcılarının (Tool Calling) kurulması.
- [ ] **Phase 26 - UI Component Creation:** Right-sidebar chat panel bileşeninin (`AdminAssistantPanel.tsx`) oluşturulması ve `AdminDashboard.tsx` ile entegrasyonu.
- [ ] **Phase 27 - Integration & E2E Verification:** Yapay zeka asistanının eylemleri doğru tetikleyip tetiklemediğinin (crawler çalıştırma, ilan onaylama) verification adımları ile test edilmesi.
