# Fırsat Kaçırma Radarı

## What This Is

Fırsat Kaçırma Radarı, üniversite öğrencilerinin burs, staj, hackathon, yarışma, sertifika ve akademik fırsatları kaçırmasını önleyen karar destek sistemidir. Öğrencinin profiline göre en uygun ve acil fırsatları öne çıkarır.

## Core Value

Öğrencinin anlık durumu, uygunluğu ve teslim tarihi yaklaşan fırsatları tek bir yerde, net bir fit/risk/öncelik skoru ile sunarak fırsat kaçırılmasını engellemek.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ React 19 + TypeScript + Vite 6 geliştirme ortamı — Phase 0
- ✓ Tailwind CSS v4 entegrasyonu ve temel animasyon kütüphanesi (Motion) — Phase 0
- ✓ Opportunity ve StudentProfile veri modellerinin canonical tanımları — Phase 0
- ✓ GNO, sınıf, dil, kariyer hedefi ve eksik belge bazlı önceliklendirme/risk skorlama motoru (`src/utils/scoring.ts`) — Phase 0
- ✓ Gemini API bağlantısı (`src/utils/gemini.ts`) ve Express proxy endpoint'i (`server.js`) — Phase 0

### Active

<!-- Current scope. Building toward these. -->

- [ ] **LND-01**: Sayfanın visual style'ını Sauce Labs (forest teal, mint green, monospace fontlar, diagrammatik hissiyat) tarzında premium komut merkezine dönüştürmek
- [ ] **LND-02**: Kahraman (Hero) alanını ilk ekran yüksekliğine (viewport) sığdırmak, alt metni ≤ 20 kelime olacak şekilde kısaltmak ve CTA'lerin kaydırmadan görünmesini sağlamak
- [ ] **LND-03**: İnteraktif bir "Radar Konsol Simülatörü" eklemek. Öğrenciler GNO, sınıf ve bölüm seçip canlı fırsatlar üzerindeki fit skorlarını simüle edebilecek
- [ ] **LND-04**: Motion kütüphanesini kullanarak zengin mikro animasyonlar (radar dalgaları, durum sinyalleri) eklemek
- [ ] **LND-05**: Tüm mevcut bölümleri (Hero, Sinyal Kartları, Agent Watchtower, Fırsatlar, FAQ) yeni tasarıma uyumlu hale getirmek

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- **Supabase Entegrasyonu** — Sonraki milestone'lara ertelendi. Bu milestone tamamen görsel ve interaktif revizyon odaklıdır.
- **Kullanıcı Giriş / Auth Sistemleri** — Şimdilik `OnboardingFlow` local state üzerinden çalışmaya devam edecek.

## Context

Proje şu anda UI ve mock veri entegrasyonu olarak işlevsel durumdadır, ancak görsel tasarımı standart ve sıradan (AI-slop) bir SaaS görüntüsündedir. Bu milestone ile projeye yüksek kaliteli teknik/komut merkezi havası kazandırılacaktır.

## Constraints

- **Styling**: Tailwind v4 ve Motion kullanılmalıdır. Yeni CSS kütüphaneleri yüklenmemelidir.
- **Aesthetics**: Mor gradyanlar ve Inter gibi varsayılan AI şablonları kullanılmamalıdır.
- **Performance**: Sadece transform ve opacity animasyonları donanım hızlandırmalı yapılmalıdır.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Görsel Tema Seçimi: Sauce Labs | Refero araştırmasındaki derin orman yeşili (#132322) ve mint yeşili (#3ddc91) komut merkezi uyumu | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-08 after start milestone v1.0 Landing Page Redesign*
