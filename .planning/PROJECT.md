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
- ✓ v2.0: Clerk-ready auth katmanı (`src/lib/auth.tsx`, local mock fallback) + login page (Google + email, split layout) — Phase 01
- ✓ v2.0: 5 kategori portalı (Hackathonlar/Burslar/Stajlar/Bootcamp'ler/Etkinlikler) + kayıt formu gate — Phase 01
- ✓ v2.0: Supabase `category_registrations` entegrasyonu + localStorage fallback (`src/lib/registration.ts`) — Phase 01
- ✓ v2.0: Post-login bright dashboard + logout (confirm) — Phase 01

### Active

<!-- Current scope. Building toward these. -->

- [ ] **LND-VIS-01**: Landing page'i Refero (GoingT primary + Gumroad secondary) referanslarına dayalı parlak, ferah, genç temaya pivot etmek — off-white (#f7faf4) zemin + lime (#e4f9c4) hero band + deep teal (#0b3d3f) yazı
- [ ] **LND-VIS-02**: Pill (999px) butonlar, 24px kart radius, çok hafif shadow, spacious density
- [ ] **LND-HERO-01**: Hero ilk ekrana sığar, headline ≤20 kelime, CTA scroll'suz görünür, animasyonlu radar pulse halkaları (imza detay)
- [ ] **LND-SECT-01**: Stats, how-it-works, product preview, source health, FAQ, closing CTA, footer — hepsi yeni temada

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- **Gerçek Clerk OAuth prod bağlantısı** — Auth katmanı Clerk-ready seam'lerle kuruldu (`src/lib/auth.tsx`); `@clerk/clerk-react` `package.json`'de. Aktivasyon için `npm install` + `VITE_CLERK_PUBLISHABLE_KEY` + seam delege gerekir (`.env.example`'de dokümante). Şu an local mock fallback ile çalışır.
- **OnboardingFlow → dark StudentConsole akışı** — Mevcut local-profil akışı korunuyor ama yeni UI rotası login → bright AuthDashboard'tır. Eski akış koddan kaldırılmadı (legacy).

## Context

Proje fonksiyonel olarak UI + mock veri entegrasyonu olarak çalışıyor. Önceki görsel yön
(Sauce Labs koyu komut merkezi → sonra cream/beige) kullanıcı tarafından beğenilmedi.
Bu milestone ile landing page, Refero referanslarına (GoingT primary, Gumroad secondary,
Runey screen) dayalı **parlak, ferah, gençlere hitap eden, güven veren** bir tasarıma
pivot ediliyor. Radar/sinyal teması lime-yeşili sinyal rengine doğal bağlantı kuruyor.

## Constraints

- **Styling**: Tailwind v4 ve Motion kullanılmalıdır. Yeni CSS kütüphaneleri yüklenmemelidir.
- **Aesthetics**: Mor gradyanlar ve generic AI şablonları kullanılmamalıdır. Akzent renkler (lime signal, emerald) sinyal/marka rolü için disiplinli kullanılır.
- **Performance**: Sadece transform ve opacity animasyonları donanım hızlandırmalı yapılmalıdır.
- **Grounding**: Tüm görsel kararlar Refero referanslarına dayanır (GoingT/Gumroad/Runey).

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| ~~Görsel Tema Seçimi: Sauce Labs~~ | ~~Derin orman yeşili + mint komut merkezi~~ | ✗ Superseded — kullanıcı koyu/cream temayı beğenmedi |
| **Görsel Tema: GoingT Bright Youth** | Refero styles: GoingT (lime canvas + deep teal ink + pill buttons + spacious + subtle shadow) + Gumroad (disciplined accent) | ✓ Locked — Phase 02-01 SPEC |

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
