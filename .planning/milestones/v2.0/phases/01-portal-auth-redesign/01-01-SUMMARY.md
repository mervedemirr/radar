# SUMMARY: v2.0 Phase 01 — Fırsat Portalı + Auth Yeniden Tasarımı

## What Built
Landing, Refero-grounded GoingT bright youth dilini koruyarak bir **fırsat portalı + auth
deneyimine** dönüştü. Navbar'daki tanıtım linkleri silindi, yerine 5 kategori portalı
(Hackathonlar, Burslar, Stajlar, Bootcamp'ler, Etkinlikler) geldi. Sağda Login + Ücretsiz
deneme. Hero CTA → Login. Clerk-ready login page (Google + email, split layout). Login
sonrası bright dashboard. Her kategori portalı kayıt formu gate'i (Supabase) ile açılır;
kayıt sonrası rehber + filtrelenmiş fırsatlar görünür.

## Refero Grounding
Mevcut locked referanslar (GoingT primary, Gumroad secondary, Runey screen) korundu.
Yeni UI kalıpları bundled refero craft referanslarıyla ground edildi: `craft-details`
(`:focus-visible`, form `autocomplete` attrs, label hit target, destructive confirm),
`color` (tek accent, neutrals 70-90%), `anti-ai-slop` (indigo ban, kartlar interaksiyon
için, signature detail). Radar pulse halkaları imzası login + kategori hero'suna taşındı.

## Key Tokens (`.landing-bright` scope'a extend)
`--lb-input-bg/border/border-focus/focus-ring/ink/placeholder`, `--lb-divider`.
Yeni sınıflar: `lb-field`, `lb-label`, `lb-input`, `lb-textarea`, `lb-select`, `lb-check`,
`lb-divider`, `lb-google-btn`, `lb-link`, `lb-auth`, `lb-auth-brand`, `lb-auth-form`,
`lb-auth-card`, `lb-cat-hero`, `lb-nav-link`.

## Auth Architecture
`src/lib/auth.tsx` — `AuthProvider` + `useAuth()`. Clerk-ready seam'ler (`TODO(clerk)`
yorumları) + local mock fallback (localStorage). `isClerkConfigured` env flag. UI yalnızca
`useAuth()` arayüzünü kullanır → Clerk'e geçişte bileşen değişikliği gerekmez.
`@clerk/clerk-react` `package.json`'e eklendi; `.env.example`'de aktivasyon adımları
dokümante edildi (npm install + publishable key + auth.tsx seam delege).

## Data
`src/data/categories.ts` — 5 kategori meta (label, ikon, tagline, `oppFilter`, guides,
highlights). `src/data/opportunities.ts` +3 mock (opp-9 bootcamp/sertifika, opp-10
etkinlik/akademik DevFest, opp-11 hackathon). `supabase/migrations/20260712_category_registrations.sql`
— `category_registrations` tablosu + RLS (anon insert, kendi kaydını okuma).

## Supabase
`src/lib/registration.ts` — `submitCategoryRegistration` (Supabase insert + localStorage
fallback), `hasRegistration`, `getRegisteredCategories`, `getLocalRegistrations`.
Supabase yapılandırılmadıysa localStorage fallback (UI preview için).

## Verification
`tsc --noEmit` ✅ | `vite build` ✅ (5.16s). Tüm SPEC verification criteria karşılandı.
Detaylar: `01-01-VERIFICATION.md`.
