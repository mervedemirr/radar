# Requirements: Fırsat Kaçırma Radarı (Landing Page Redesign)

**Defined:** 2026-07-08
**Core Value:** Öğrencinin anlık durumu, uygunluğu ve acil fırsatları tek bir yerde, net bir fit/risk/öncelik skoru ile sunarak fırsat kaçırılmasını engellemek.

## v1 Requirements

### Görsel Tasarım & Tema (Sauce Labs)

- [ ] **LND-01**: Sayfanın visual style'ını Sauce Labs (forest teal `#132322` zemin, mint green `#3ddc91` vurgular, monospace fontlar, diagrammatik detaylar) tarzında premium komut merkezine dönüştürmek
- [ ] **LND-02**: Yazı tiplerini `Plus Jakarta Sans` (sans-serif UI), `Space Grotesk` (display/başlık) ve `Space Mono` (teknik monospaced detaylar) olarak güncellemek
- [ ] **LND-03**: Tüm kartların sınır yarıçaplarını (border-radius) 20px (kartlar) ve 32px (butonlar) şeklinde standardize etmek
- [ ] **LND-04**: Gölgeleri (box-shadow) kaldırıp veya son derece hafifleterek derinliği renk geçişleriyle sağlamak

### Kahraman Alanı (Hero Viewport Cap)

- [ ] **LND-05**: Kahraman alanının ilk ekran yüksekliğine (`min-h-[100dvh]` yerine tam olarak sığacak şekilde düzenlenmesi) ve CTA butonlarının scroll gerektirmeden görünmesini sağlamak
- [ ] **LND-06**: Kahraman alanındaki alt metni 20 kelime altında ve vurucu olacak şekilde sadeleştirmek
- [ ] **LND-07**: Navigasyon yüksekliğini 72px ile sınırlamak ve tek satırda hizalamak
- [ ] **LND-08**: Aynı hedefe yönlenen mükerrer CTA'leri kaldırmak (örneğin "Profili Başlat" ve "Panele Dön" için tutarlı tek bir buton dili kullanmak)

### İnteraktif Radar Konsol Simülatörü

- [ ] **LND-09**: Anasayfaya bir "Radar Konsol Simülatörü" eklemek
- [ ] **LND-10**: Öğrencilerin GNO, sınıf ve bölüm bilgilerini seçebileceği interaktif input elemanları tasarlamak
- [ ] **LND-11**: Seçilen verilere göre mock fırsatların eşleşme (fit) skorunu ve risk skorunu canlı olarak güncelleyen hesaplama logic'ini bağlamak

### Mikro Animasyonlar & Sinyal Mekanizmaları

- [ ] **LND-12**: Motion kütüphanesini kullanarak radar dalgası (pulse) ve sinyal yayılım animasyonları eklemek
- [ ] **LND-13**: Arka plan tarama durumunu simüle eden yeşil yanıp sönen "durum sinyalleri" (status indicators) eklemek
- [ ] **LND-14**: Donanım hızlandırmalı transform/opacity animasyonları ile elemanların ekrana akıcı gelmesini sağlamak

### Mevcut Bileşenlerin Dönüşümü

- [ ] **LND-15**: Sinyal kartlarını (Signal Cards) ve platform kaynaklarını (Source Health Snapshot) Sauce Labs kart tasarımına (Semi-transparent overlay veya solid slate green) uyarlamak
- [ ] **LND-16**: Agent Watchtower (Arka plan sürekliliği) görünümünü komut satırı izleme ekranına dönüştürmek
- [ ] **LND-17**: Sıkça Sorulan Sorular (FAQ) bölümünü akordeon yapısıyla Sauce Labs çizgilerine taşımak

## v2 Requirements

### Supabase & Persistence

- **DB-01**: Profil verilerinin ve fırsatların Supabase üzerinde tutulması
- **DB-02**: Auth entegrasyonu ile öğrenci oturumlarının kalıcı hale getirilmesi
- **API-01**: Admin konsolunda API/RSS/Scraper kaynaklarının dinamik olarak yönetilebilmesi

## Out of Scope

| Feature | Reason |
|---------|--------|
| Gerçek Zamanlı Bildirimler (Push Notification) | Milestone 1 için kapsam dışı, e-posta/in-app bildirimler yeterlidir |
| Scraper/Worker Geliştirilmesi | Node worker/scraper bağımsız bir iş parçasıdır, UI redesign kapsamına girmez |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| LND-01 | Phase 1 | Pending |
| LND-02 | Phase 1 | Pending |
| LND-03 | Phase 1 | Pending |
| LND-04 | Phase 1 | Pending |
| LND-05 | Phase 2 | Pending |
| LND-06 | Phase 2 | Pending |
| LND-07 | Phase 2 | Pending |
| LND-08 | Phase 2 | Pending |
| LND-09 | Phase 3 | Pending |
| LND-10 | Phase 3 | Pending |
| LND-11 | Phase 3 | Pending |
| LND-12 | Phase 4 | Pending |
| LND-13 | Phase 4 | Pending |
| LND-14 | Phase 4 | Pending |
| LND-15 | Phase 5 | Pending |
| LND-16 | Phase 5 | Pending |
| LND-17 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 17 total
- Mapped to phases: 17
- Unmapped: 0 ✓

## v4 Requirements

### Üyelik Kapısı (Kategori Portalları)
- [ ] **v4-GATE-01**: Üye olmayan kullanıcı kategori portalında fırsat listesini/detayları göremez; yalnızca "Üye ol" kapısı görür.
- [ ] **v4-GATE-02**: Üye olma (Google ile) sonrası portal içeriği (rehber + fırsat listesi) açılır.
- [ ] **v4-GATE-03**: Üyelik formu "başvuru" değil "üyelik" olarak çerçevelenir (kopya + CTA).
- [ ] **v4-APPLY-01**: Fırsat kartındaki "Başvur" ilanın asıl sayfasına (originalUrl, yeni sekme) yönlendirir; modal değil.

### Sosyal Fırsatlar (Dashboard)
- [ ] **v4-SOCIAL-01**: Dashboard "Genel Bakış" sekmesi "Fırsatlar" olarak yeniden adlandırılır ve sosyal-medya tarzı eğlenceli feed olur.
- [ ] **v4-SOCIAL-02**: Kategoriler ayrı sekme yerine "Fırsatlar" altında story/benzeri seçici olarak yer alır.
- [ ] **v4-SOCIAL-03**: Fırsat feed kartlarında "Başvur" ilan sayfasına external link, hızlı kaydet mevcut.
- [ ] **v4-OVERVIEW-01**: "Başvurularım" sekmesi kişiye dair genel bakış (ad/üniversite/bölüm/GNO/sınıf/ilgi/CV durumu) + başvuruları içerir.

### Profil + Uygunluk Agent'ı
- [ ] **v4-PROFILE-01**: Profil sekmesinde CV durumu + "İlgi alanların" tanıtıcı metin bölümü bulunur.
- [ ] **v4-PROFILE-02**: Profil sekmesine "Uygunluk Agent'ı" eklenir.
- [ ] **v4-AGENT-01**: Agent; kullanıcının ilgi alanı, başarı (beceri), bilgi (GNO/sınıf/bölüm/kariyer hedefi) ve CV'sini inceleyip her kategori için uygunluk yüzdesi gösterir.
- [ ] **v4-AGENT-02**: Her kategori için uygunluk % + seviye + kısa gerekçe + eşleşen fırsat sayısı gösterilir (predictForCategory motoru; opsiyonel Gemini anlatımı, kural-bazlı fallback).

## Traceability (v4)

| Requirement | Phase | Status |
|-------------|-------|--------|
| v4-GATE-01 | Phase 1 | Done |
| v4-GATE-02 | Phase 1 | Done |
| v4-GATE-03 | Phase 1 | Done |
| v4-APPLY-01 | Phase 1 | Done |
| v4-SOCIAL-01 | Phase 2 | Done |
| v4-SOCIAL-02 | Phase 2 | Done |
| v4-SOCIAL-03 | Phase 2 | Done |
| v4-OVERVIEW-01 | Phase 2 | Done |
| v4-PROFILE-01 | Phase 3 | Done |
| v4-PROFILE-02 | Phase 3 | Done |
| v4-AGENT-01 | Phase 3 | Done |
| v4-AGENT-02 | Phase 3 | Done |

---
*Requirements defined: 2026-07-08*
*Last updated: 2026-07-13 — v4.0 section added*
