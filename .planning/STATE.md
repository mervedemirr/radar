# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-08)

**Core value:** Öğrencinin anlık durumu, uygunluğu ve acil fırsatları tek bir yerde, net bir fit/risk/öncelik skoru ile sunarak fırsat kaçırılmasını engellemek.
**Current focus:** v5.0 Phase 28 — AI Match Prediction, Recommendation & Insight

## Current Position

Milestone: v5.0 Akış Düzeltmeleri + Bio + Dashboard Zenginleştirme + Landing Haber
Phase: 28 of 28
Plan: 1 of 1 in current phase
Status: Complete (build + linter successful)
Last activity: 2026-07-19 — AI Prediction (skorlama, gerekçeler, eksik profiller), AI Recommendation (öğrenciye ilan önerme, ilana öğrenci önerme / ideal profilleri çıkarma) ve AI Insight (trend analizi, popülerlik, sistem geliştirmeleri) özellikleri AIMatchEngine ve AIOpportunityAssistant servislerine eklenerek Express API (/api/admin/assistant) route'unda action'lar olarak maplendi. Lokal doğrulama testleri başarıyla tamamlandı.

Docs: .planning/milestones/v5.0/phases/28-ai-prediction-recommendation-insight/

Last activity (Phase 27): 2026-07-19 — AI Content Generation yetenekleri AI Fırsat Asistanı servisine eklendi. Başlık önerisi (`suggestTitle`), profesyonel açıklama (`generateProfessionalDescription`), 2-3 cümlelik kısa özet (`generateShortSummary`), SEO açıklaması (`generateSeoDescription`) ve etiket önerileri (`suggestTags`) eklenerek API router'da `/api/admin/assistant` action'ları olarak maplendi. Lokal testler `scratch/test-assistant.js` üzerinden başarıyla doğrulandı.

Docs: .planning/milestones/v5.0/phases/27-ai-content-generation/

Last activity (Phase 26): 2026-07-19 — AI Opportunity Type tahmini ve kategorileri (Internship, Scholarship, Job, vb.) AI Fırsat Asistanı servisine eklendi. Supabase veritabanında opportunities tablosuna opportunity_type sütununu eklemek için SQL migrasyonu oluşturuldu, GET ve POST uç noktalarında maplendi. UI tarafında seçilebilir dropdown, real-time analiz kutucuğu eklendi ve backend payload veri parametresi eşleştirildi.

Docs: .planning/milestones/v5.0/phases/26-ai-opportunity-type-prediction/


2026-07-19 — Admin "Yeni Fırsat" ekranında gerçek zamanlı güncellenen AI Analiz Paneli entegre edildi. Kategori, Güven Skoru, Eksik Alanlar, Etiket Sayısı, Duplicate Riski ve AI Match Hazırlığı kriterleri listelendi. Formun teknolojik beceri/etiket alanı tamamen düzenlenebilir, manuel etiket eklemeli ve silmeli yapıya geçirildi. "AI ile İyileştir" açıklamayı profesyonelleştirecek ve yazım hatalarını giderecek şekilde güncellendi.
Docs: .planning/milestones/v5.0/phases/25-admin-ai-analiz-paneli/


2026-07-19 — Admin "İlan Oluştur" panelinde AI Fırsat Asistanı UI entegrasyonu tamamlandı. Adminlerin Link, Açıklama ve Başlık girmesini sağlayan arayüz kuruldu. "AI ile Doldur", "AI ile İyileştir", "AI Etiket Oluştur" ve "AI Analiz" butonları eklendi. Taslak formuna Organizasyon, Opportunity Type (isOnline), Link (originalUrl), Eligibility (requiredDepartments) ve Summary alanları eklenerek adminlerin düzenleme yapabilmesi sağlandı.
Docs: .planning/milestones/v5.0/phases/24-admin-ai-assistant-ui/


2026-07-19 — AI Opportunity Assistant servisi (AIOpportunityAssistant.js) ve Express api uç noktası oluşturuldu. 6 temel fonksiyon (generateOpportunity, improveDescription, generateTags, predictCategory, detectMissingFields, generateSummary) mevcut LLM altyapısıyla çalışacak şekilde eklendi ve veritabanı kaydı olmadan test edildi.
Docs: .planning/milestones/v5.0/phases/23-ai-opportunity-assistant-service/


2026-07-19 — Uygunluk gerekçesi (getSuitabilityJustification) ve üniversite sosyal kanıt gösterimi (getUniversitySocialProof) entegre edildi. Profil tabındaki İlgi Alanları kaldırılıp JSX hatası düzeltildi; İstatistikler tabı kaldırılıp kartları profil sayfasına taşındı.
Docs: .planning/milestones/v5.0/phases/22-suitability-justification-and-social-proof/


2026-07-18 — Ajanlar için bağımsız çalışan, zamanlama (Scheduler) motoru geliştirildi: AgentScheduler.js sınıfı, staj, burs, hackathon ve etkinlik ajanlarını otomatik olarak yalnızca 12:00, 15:00 ve 18:00 saatlerinde tetikleyecek şekilde yapılandırıldı. Bu saatler dışında ajanların otomatik çalışması engellendi. Express backend sunucusunda /api/admin/scheduler-status GET ucu oluşturuldu ve bu veriler Yönetici Paneli "Servis & API Bağlantıları" tabına entegre edilerek ajanların son çalışma zamanları ve bir sonraki çalışma tahminleri görselleştirildi. tsc ve build başarılı.
Docs: .planning/milestones/v5.0/phases/12-agent-scheduler-system/



2026-07-14 (Phase 03) — Erişim kapısı + navigasyon + marquee: Dashboard menüsüne "Tüm Fırsatlar" eklendi (origin-aware geri dönüş). Yeni paylaşılan `AuthGateModal`: üye olmayan detay/kaydet/"Daha Fazlasını Gör" tıklayınca pencere çıkıyor, detay açılmıyor. Landing marquee üye olmayana 6 (üyeye 12), akış üye olmayana 3 vitrin kartı + kilit CTA. **Marquee kök nedeni:** `.lb-marquee-item` `blur(2.5px)`+`opacity .55` ile buğuluydu ve `isSignedIn` bloğunun içindeydi → blur kaldırıldı, herkese görünür yapıldı. SSR render testleri: 9/9 + 7/7 pass.
Docs: .planning/milestones/v5.0/phases/03-access-gating-nav-marquee/

2026-07-16 (Phase 04) — Portal ↔ Tüm Fırsatlar bağlantısı: `CategoryPortal` header'ına "Tüm Fırsatlar" bağlantısı (desktop nav-link + her ekranda `LayoutGrid` outline buton). `allOppsOrigin` tipine `'category'` eklendi; `AllOpportunities` "Geri" tuşu artık portaldan gelindiyse portala dönüyor (origin-aware). tsc + build temiz. Refero/gsd skill'leri ve Refero MCP ortamda yok — Refero-First adımı yine atlandı, GoingT teması korundu.
Docs: .planning/milestones/v5.0/phases/04-portal-allopps-link/

2026-07-16 (Phase 05) — Tüm Fırsatlar LinkedIn paneli: Portal navbar'ındaki "Tüm Fırsatlar" nav-link'i silindi (tek buton kaldı). `AllOpportunities` arama bölümü tek satır kompakt bara indirildi; kategori chip satırı → inline `field-select` dropdown. Yeni `MatchMeter` + `fitTier` (4 kademe: Güçlü/İyi/Kısmi/Düşük uyum, renk + progress bar) ile kart-içi uygunluk göstergesi LinkedIn tarzı iyileştirildi; sidebar "Radar AI" yüzdeleri de kademe rengine bağlandı. Kart aksiyonları: tam genişlik "Detayları Gör" + ikon bookmark. tsc + build temiz, tarayıcı UAT bekliyor.
Docs: .planning/milestones/v5.0/phases/05-allopps-linkedin-panel/

2026-07-16 (Phase 06) — Üye giriş yönlendirmesi + sohbet bilgi zenginleştirme: Oturumu açık üye artık landing'de değil "Tüm Fırsatlar" akışında başlıyor (App.tsx tek-seferlik `isReady`+`isSignedIn` redirect; `authReturnView`'a `'all-opportunities'` eklenip varsayılan yapıldı, Geri origin='auth-dashboard'). ChatWidget gerçek çok turlu sohbete çevrildi: `chatWithAssistant` artık geçmiş (son 6 tur) + `ASSISTANT_SYSTEM` grounding promptu (fit ağırlıkları, akışlar, belgeler) kullanıyor; `localReply` fallback dalları genişletildi; UI'a hazır soru chip'leri eklendi. tsc + build temiz, tarayıcı UAT bekliyor.
Docs: .planning/milestones/v5.0/phases/06-member-entry-chat-knowledge/

2026-07-16 (Phase 09) — Üye landing'de başlasın: Phase 06'daki tek-seferlik açılış redirect'i (üye → Tüm Fırsatlar) geri alındı. `didAuthLandingRedirect` ref + `isReady` kaldırıldı; `authReturnView` varsayılanı `'landing'`, `handleGoToLogin` → landing. Artık oturumu açık üye uygulamayı açınca ve generic "Giriş Yap" sonrası landing'de başlıyor/dönüyor (portal→category, profil-düzenle→dashboard yolları korundu). tsc + build temiz.
Docs: .planning/milestones/v5.0/phases/09-member-starts-on-landing/

2026-07-16 (Phase 08) — Landing nav etiketleri + öne çıkan fırsatlar vitrini: Üye landing nav'ında "Dashboard" → "Tüm Fırsatlar" (`onOpenAllOpportunities`, LayoutGrid), "Çıkış" → "Profil" (`onGoToProfile`, User). Stats bar altına "Şu an öne çıkan fırsatlar" grid'i eklendi (featuredOpps ×4: kategori/aciliyet pill, uyum% bar, kariyer etkisi rozeti, İncele CTA, üye değilse AuthGateModal). Yalnızca mevcut `lb-*` token/renkleri kullanıldı — tasarım bozulmadı. tsc + build temiz. **Refero MCP bu oturumda hâlâ yüklü değil** (restart+auth bekliyor) → Refero-First canlı çalışmadı.
Docs: .planning/milestones/v5.0/phases/08-landing-nav-featured-opps/

2026-07-16 (Phase 07) — Uyum CTA düzeltme + Ana Sayfa navigasyonu: "Tüm Fırsatlar" kart-içi uyum CTA'sındaki yanlış "Giriş yap" kaldırıldı → üye+profilsiz için "Profili tamamla" (`onOpenProfile`), üye olmayana CTA hiç gösterilmiyor (sayfa kapısı yönlendiriyor). AllOpportunities header'ına ve AuthDashboard sidebar'ına `Home` ikonlu "Ana Sayfa" (→ landing) eklendi; App.tsx `onGoHome` bağladı. tsc + build temiz. **Gözlem (fix yok):** AuthDashboard "Profil" sekmesinde "Becerilerim & belgelerim" kartı "İlgi alanların" map döngüsü içine kaymış (iç içe JSX) — ayrı fazda düzeltilmeli.
Docs: .planning/milestones/v5.0/phases/07-allopps-cta-fix-home-nav/

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 1
- Average duration: 0 min
- Total execution time: 0.0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| Phase 1 | 1 | 1 | 0 |
| Phase 2 | 1 | 0 | 0 |
| Phase 3 | 2 | 0 | 0 |
| Phase 4 | 1 | 0 | 0 |
| Phase 5 | 2 | 0 | 0 |

**Recent Trend:**
- Last 5 plans: None
- Trend: Stable

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Phase 2]: Görsel Tema Pivot: GoingT Bright Youth (lime canvas + deep teal ink + pill buttons + spacious + subtle shadow) — Sauce Labs koyu tema superseded. Refero: GoingT (styles) + Gumroad (styles) + Runey (screens)

### Pending Todos

None yet.

### Blockers/Concerns

- **Refero MCP + skill'ler kuruldu (2026-07-16), oturum yeniden başlatma + auth bekliyor.**
  `claude mcp add --scope user --transport http refero https://api.refero.design/mcp` ile
  eklendi (durum: "Needs authentication"). `refero-design` skill'i `npx skills add` ile
  kuruldu (`~/.agents/skills/refero-design`, Claude Code'a symlink). Yerel `gsd` skill'i
  `.claude/skills/gsd/SKILL.md` olarak oluşturuldu. **Aktif olması için Claude Code yeniden
  başlatılmalı; ardından `/mcp` ile Refero'ya tarayıcıdan giriş yapılmalı.** O ana kadar
  `refero_search_*` araçları bu oturumda ÇAĞRILAMAZ. Phase 02-07 tasarımları GoingT Bright
  Youth kararına ve `--lb-*` token'larına dayandırıldı; sahte referans üretilmedi.
- **Planning tutarsızlığı:** `ROADMAP.md` hâlâ v1.0 fazlarını listeliyor, `STATE.md` v5.0
  diyor. Ayrıca `.planning/PHASE-01-PLAN.md` kökte — GSD folder constraint'ini ihlal ediyor.
- **`tsconfig.json`'da `strict` kapalı.** v5.0 Phase 02'deki beyaz ekran hatası tam da bu
  yüzden derlemeden geçmişti. Açılması önerilir.
- **Skorlama hatası (açık):** `getMissingDocuments` Türkçe `'transkript'` arıyor ama veri
  `'transcript'` tutuyor → eksik transkript hiçbir zaman tespit edilmiyor.

## Deferred Items

Items acknowledged and carried forward from previous milestone close:

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| *(none)* | | | |

## Session Continuity

Last session: 2026-07-08 21:05
Stopped at: Created planning documents (.planning/ PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, config.json)
Resume file: None
