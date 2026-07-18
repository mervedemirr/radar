# Phase 09 — Üye Landing'de Başlasın (Phase 06 Redirect Geri Alımı) — SUMMARY

**Tarih:** 2026-07-16
**Durum:** Complete (tsc + vite build temiz)

## Kullanıcı isteği
"Üye olan kişi landing page sayfasında başlasın." → Phase 06'da eklenen
"üye açılışta Tüm Fırsatlar'da başlasın" davranışının tersi. Landing artık
üye-farkında olduğu (Phase 08: "Tüm Fırsatlar"/"Profil" nav + öne çıkan
fırsatlar) için üyeye ana sayfa olarak uygun.

## Değişiklikler — `src/App.tsx`
- **Tek-seferlik açılış redirect'i kaldırıldı** (`didAuthLandingRedirect` ref +
  `isReady`/`isSignedIn` effect'i). Oturumu açık üye uygulamayı açtığında artık
  `currentView` varsayılan `landing`'de kalıyor → landing'de başlıyor.
- `useRef` importu ve `isReady` destructure'ı kaldırıldı (artık kullanılmıyor).
- `authReturnView` tipi `'landing' | 'auth-dashboard' | 'category'`, varsayılan
  **`'landing'`**. `handleGoToLogin` artık `'landing'` set ediyor → generic
  "Giriş Yap" sonrası da landing'e dönülüyor.
- `handleAuthed` ve login-return effect'indeki `all-opportunities` origin
  ayar satırları (Phase 06) temizlendi (artık ölü koddu).
- Korunan yollar: portal login → `category`, profil-düzenle → `auth-dashboard`
  (profil sekmesi), dashboard/all-opps "Geri" origin mantığı (Phase 04/07).

## Sonuç akışları
- Oturumu açık üye uygulamayı açar → **landing** (üye nav'ı + öne çıkan fırsatlar).
- Landing "Giriş Yap" → login → **landing** (üye olarak).
- Portal "Giriş Yap" → login → **portal** (değişmedi).
- Profili düzenle (üye değilse) → login → **dashboard/profil** (değişmedi).

## Doğrulama
- `npx tsc --noEmit` → temiz.
- `npx vite build` → başarılı.
- **Tarayıcı UAT bekliyor** (oturumu açık üye ile aç → landing gelmeli).

## Not
Refero MCP bu oturumda hâlâ yüklü değil (restart + `/mcp` auth bekliyor).
Bu faz saf navigasyon/mantık değişikliği; UI/görsel karar içermediği için
Refero-First tetiklenmedi.
