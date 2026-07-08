# Roadmap: Fırsat Kaçırma Radarı (Landing Page Redesign)

## Overview

Fırsat Kaçırma Radarı'nın lansman arayüzünü (Landing Page) sıradan bir SaaS şablonundan çıkarıp, Sauce Labs esintili, veri odaklı ve yüksek etkileşimli bir "öğrenci staj/burs komut merkezi" görünümüne kavuşturma yolculuğu.

## Milestones

- 🚧 **v1.0 Landing Page Redesign** — Aşamalar 1-5 (Devam Ediyor)
- 📋 **v2.0 Database Integration** — Aşamalar 6-8 (Planlandı)

## Phases

### 🚧 v1.0 Landing Page Redesign (Devam Ediyor)

**Milestone Goal:** Landing page'i tamamen premium Sauce Labs tasarım diline uyarlamak ve öğrenci fit/risk skorlama özelliklerini interaktif kılmak.

#### Phase 1: Tasarım Sistemi & Renk Belirteçleri (Tokens) Entegrasyonu
**Goal**: Sauce Labs renklerini, yazı tiplerini ve border-radius kurallarını projeye kazandırmak
**Depends on**: Başlangıç (Phase 0)
**Requirements**: LND-01, LND-02, LND-03, LND-04
**Success Criteria**:
  1. Sayfa arka planı derin orman yeşili (`#132322`) renge bürünür.
  2. `Plus Jakarta Sans`, `Space Grotesk` ve `Space Mono` fontları başarıyla yüklenir ve atanır.
  3. Kartların border-radius kuralları 20px, butonlar 32px olarak uygulanır.
**Plans**: 1 plan
- [x] 01-01: `src/index.css` dosyası içindeki tema belirteçlerini Sauce Labs renk ve font şemasına göre güncellemek.

#### Phase 2: Kahraman Alanı (Hero) & Navigasyon Sınırlandırması
**Goal**: Kahraman alanını ilk ekrana sığdırıp CTA butonlarının scroll yapmadan görünmesini sağlamak
**Depends on**: Phase 1
**Requirements**: LND-05, LND-06, LND-07, LND-08
**Success Criteria**:
  1. Kahraman alanı desktop ve mobil cihazlarda dikey ekrana sığar (`min-h-[100dvh]` yerine `h-[calc(100dvh-72px)]` veya dengeli bir padding).
  2. Alt başlık metni 20 kelimenin altındadır ve oldukça vurucudur.
  3. Navigasyon barı 72px yükseklikle sınırlanır ve tek satırda kalır.
  4. Mükerrer olan veya sığmayan butonlar elenir.
**Plans**: 1 plan
- [ ] 02-01: `src/components/LandingPage.tsx` kahraman alanını ve navigasyonu yeniden tasarlamak.

#### Phase 3: İnteraktif Radar Konsol Simülatörü
**Goal**: Öğrencilerin kendi profillerine göre canlı skorlama yapabilecekleri interaktif bir konsol eklemek
**Depends on**: Phase 2
**Requirements**: LND-09, LND-10, LND-11
**Success Criteria**:
  1. Öğrencinin GNO, Sınıf ve Bölüm seçebileceği temiz bir form paneli anasayfada yer alır.
  2. Seçim yapıldığında opportunities verisi anlık olarak `src/utils/scoring.ts` motorundan geçirilerek fit ve risk skorları güncellenir.
**Plans**: 2 plan
- [ ] 03-01: Simülatör arayüz paneli bileşenini oluşturmak.
- [ ] 03-02: Form girdilerini scoring motoruna bağlayıp fırsat kartlarında canlı güncelleme yapmak.

#### Phase 4: Mikro Animasyonlar & Durum Sinyalleri
**Goal**: Donanım hızlandırmalı Motion animasyonları ve radar sinyal efektleri eklemek
**Depends on**: Phase 3
**Requirements**: LND-12, LND-13, LND-14
**Success Criteria**:
  1. Radar simülatöründe pulsing ripple (halka yayılım) animasyonu aktif olur.
  2. Platform durum snapshotlarında yeşil/sarı/kırmızı sinyal ışıkları (ping/pulse) animasyonlu çalışır.
  3. Sayfadaki diğer tüm kartlar ekrana yumuşak bir stagger/fade-in geçişiyle gelir.
**Plans**: 1 plan
- [ ] 04-01: `framer-motion` (motion) ile anasayfaya dalga ve durum geçiş animasyonlarını entegre etmek.

#### Phase 5: Mevcut Bölümlerin Yeniden Tasarımı & FAQ Akordeon
**Goal**: Sinyal kartları, Watchtower ve FAQ bölümlerini yeni Sauce Labs dilinde tamamlamak
**Depends on**: Phase 4
**Requirements**: LND-15, LND-16, LND-17
**Success Criteria**:
  1. Sinyal kartları ve platform health listeleri şeffaf overlay kutulara taşınır.
  2. Agent Watchtower alanı akıcı log akışına sahip teknik bir komut kutusu gibi davranır.
  3. FAQ alanı minimal akordeon yapısına dönüştürülür.
**Plans**: 2 plan
- [ ] 05-01: Watchtower, Fırsat Kartları ve Sinyal Kartları tasarımını yenilemek.
- [ ] 05-02: FAQ akordeon bileşeni kodlamak.

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Tasarım Sistemi | v1.0 | 1/1 | Completed | 2026-07-08 |
| 2. Hero & Navigasyon | v1.0 | 0/1 | Not started | - |
| 3. İnteraktif Simülatör | v1.0 | 0/2 | Not started | - |
| 4. Mikro Animasyonlar | v1.0 | 0/1 | Not started | - |
| 5. FAQ & Diğer Bölümler | v1.0 | 0/2 | Not started | - |
