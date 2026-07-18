# Phase 08 — Landing Nav Etiketleri + Öne Çıkan Fırsatlar Vitrini — SUMMARY

**Tarih:** 2026-07-16
**Durum:** Complete (tsc + vite build temiz)

## Kullanıcı isteği
1. Üye girişinde **landing nav**: "Çıkış" yerine **"Profil"**, "Dashboard"
   yerine **"Tüm Fırsatlar"**.
2. Landing beğeniliyor ama **bir öğrenciye "cazip fırsatlar var" hissi vermiyor**;
   güncel tasarım ve renkleri **bozmadan** geliştir.

## Değişiklikler — `src/components/LandingPage.tsx`

### Nav etiketleri (üye)
- "Dashboard" (outline) → **"Tüm Fırsatlar"** (`LayoutGrid` ikon, `onOpenAllOpportunities`).
- "Çıkış" (primary) → **"Profil"** (`User` ikon, `onGoToProfile`).
- `LogOut` importu kaldırıldı; `LayoutGrid` + `User` eklendi. (`onLogout` prop'u
  arayüzde duruyor, App hâlâ geçiyor; tsconfig'de `noUnusedLocals` yok → sorun yok.)

### Yeni "Öne çıkan fırsatlar" vitrini (stats bar ile "Nasıl çalışır" arası)
- `featuredOpps` (kariyer etkisine göre ilk 4) somut, taranabilir kart grid'i
  (md 2 sütun). Her kart: kategori pill'i, aciliyet pill'i (deadline),
  başlık + kurum, 2 satır özet, **"Sana uyum %" progress bar**
  (`calcFitScore(MOCK_PREVIEW_STUDENT, o)`), **kariyer etkisi x/10** rozeti ve
  "İncele →" CTA. Kart tıklanınca `requestViewOpportunity` (üye değilse
  `AuthGateModal` açılır — mevcut kapı mantığı korundu).
- **Renk/tasarım kuralı:** yalnızca mevcut `lb-*` token'ları ve pill sınıfları
  (`lb-pill-*`, `lb-card`, `--lb-emerald`, `--lb-surface-tint`, `--lb-stroke`)
  kullanıldı; yeni renk/gölge/efekt eklenmedi. Marquee vitrini ile aynı
  `MOCK_PREVIEW_STUDENT` fit mantığı → tutarlı.

## Doğrulama
- `npx tsc --noEmit` → temiz.
- `npx vite build` → başarılı.
- **Tarayıcı UAT bekliyor.**

## GSD / Refero-First notu
- **Refero MCP bu oturumda hâlâ yüklü DEĞİL** (Claude Code yeniden başlatılmadı;
  ToolSearch `refero_search_*` döndürmedi). Bu nedenle §2 Refero-First canlı
  çalıştırılamadı; tasarım kullanıcının açık "renkleri bozma" kısıtına ve mevcut
  tasarım token'larına dayandırıldı, sahte referans üretilmedi. Restart + `/mcp`
  auth sonrası Refero-First tam devreye girecek (bkz. Phase 07 sonrası kurulum).

## Taşınan gözlem (hâlâ açık)
`AuthDashboard.tsx` Profil sekmesindeki iç içe JSX (Becerilerim & belgelerim
kartının İlgi-alanları map'i içine kayması) düzeltilmedi — ayrı faz.
