# VERIFICATION: v2.0 Phase 01 — Fırsat Portalı + Auth Yeniden Tasarımı

## Build & Type Check
- ✅ `npm run lint` (tsc --noEmit) — hatasız
- ✅ `npm run build` (vite build) — başarılı, 5.16s, 2130 modül
- ⚠️ esbuild CSS minify `file:line` warning — pre-existing Tailwind v4 artifact, build'i bozmuyor
- ⚠️ Chunk >500kB uyarısı — pre-existing (Gemini SDK + React + motion)

## Verification Criteria (SPEC §Verification)
1. ✅ Navbar: `Nasıl çalışır/Ürün önizlemesi/SSS` silindi; `Hackathonlar/Burslar/Stajlar/Bootcamp'ler/Etkinlikler` (CATEGORY_NAV_ORDER) eklendi.
2. ✅ Navbar sağ: `Giriş Yap` (outline) + `Ücretsiz deneme` (primary); giriş yaptıysa `Dashboard`.
3. ✅ Hero CTA → `handlePrimaryCta` (isSignedIn ? Dashboard : Login). `primaryCtaLabel` = `Giriş Yap` / `Dashboard`.
4. ✅ Login page: split layout (`lb-auth`), `Google ile devam et` (multicolor G) + e-posta/şifre, signup toggle, bright tema, radar pulse imza sol panelde.
5. ✅ CategoryPortal: kategori hero + gate (kayıt yoksa form) + post-kayıt (rehber + fırsatlar).
6. ✅ Form → `submitCategoryRegistration` (Supabase `category_registrations` + localStorage fallback) → `registered=true` → içerik görünür.
7. ✅ Login sonrası AuthDashboard (bright); Logout → confirm modal → `authSignOut` + landing.
8. ✅ Tüm yeni sayfalar `landing-bright` + `--lb-*` dili; radar pulse halkaları login + kategori hero'sunda.
9. ✅ tsc + vite build başarılı.

## Files Changed
**Yeni:** `src/data/categories.ts`, `src/lib/auth.tsx`, `src/lib/registration.ts`, `src/components/LoginPage.tsx`, `src/components/CategoryPortal.tsx`, `src/components/AuthDashboard.tsx`, `supabase/migrations/20260712_category_registrations.sql`
**Düzenlenen:** `src/types.ts`(+), `src/components/LandingPage.tsx`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/data/opportunities.ts`(+3), `package.json`, `.env.example`

## Manual Flow (önerilen UAT)
1. Landing → "Hackathonlar" → kayıt formu → doldur → rehber + fırsatlar görünür.
2. Landing → "Giriş Yap" → login page → "Google ile devam et" → AuthDashboard.
3. AuthDashboard → "Burslar" kartı → CategoryPortal (kayıtlı e-posta ile) → içerik.
4. AuthDashboard → "Çıkış" → confirm modal → landing.
