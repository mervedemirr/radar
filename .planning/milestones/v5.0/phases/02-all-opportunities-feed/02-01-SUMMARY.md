# Phase 02 — Summary

**Milestone:** v5.0 · **Phase:** 02 — "Tüm Fırsatlar" sonsuz akış sayfası
**Date:** 2026-07-14 · **Status:** ✅ Complete (build + logic verified, browser UAT pending)

## Ne yapıldı

Sayfanın iskeleti ve route'u **zaten mevcuttu** (`AllOpportunities.tsx`, App.tsx'te
`all-opportunities` view'ı, Landing'de `onOpenAllOpportunities` bağlı). Bu faz eksikleri
tamamladı ve akışı çökerten bir hatayı düzeltti.

### 1. Kritik hata düzeltmesi — çıkış yapmış kullanıcıda beyaz ekran
`src/utils/scoring.ts` → `normalizeStudent` guard'sızdı; `strict` kapalı olduğu için
TypeScript yakalamıyordu. "Daha Fazlasını Gör" üye olmayan kullanıcıda sayfayı
çökertiyordu. Artık `null/undefined` güvenli (`EMPTY_STUDENT` tabanı) ve public scorer
imzaları genişletildi. `toStudentProfile` export edildi.

### 2. Sonsuz kaydırma (yeni)
Önceden tüm liste tek seferde render ediliyordu. Artık `IntersectionObserver` +
`PAGE_SIZE = 6` sayfalama, iskelet kart, filtre değişiminde reset. Stagger gecikmesi
sayfa-göreli yapıldı (`idx % PAGE_SIZE`) — aksi halde alt kartlarda saniyelerce gecikme
birikiyordu.

### 3. Sağ sidebar (yeni)
Tek bir genel "Radar Önerisi" kartı vardı. Eklendi: **Trend Fırsatlar**,
**Yaklaşan Son Tarihler** (aciliyet rozetli), **Radar AI Önerileri** (fit ≥ %50).

### 4. "Profili Düzenle" yönlendirmesi
`profile-settings` yerine **Dashboard → Profil sekmesi**. `AuthDashboard` artık
`initialTab` prop'u alıyor; üye değilse login üzerinden aynı sekmeye düşülüyor.
Normal dashboard girişlerinde sekme varsayılana resetleniyor (yapışkan sekme önlendi).

### 5. Mock veri genişletildi (11 → 32)
Sonsuz kaydırma 11 kayıtla anlamsızdı (2 sayfa; "Staj" filtresinde tek kart). CLAUDE.md
mock ilkelerine göre 21 gerçekçi kayıt eklendi (ASELSAN, TÜBİTAK, Trendyol, Baykar, VKV,
TEV, TEKNOFEST, Erasmus+ …), canonical + legacy alanlar birlikte dolduruldu.

### 6. Küçük düzeltmeler
- `bg-coral-100/800/200` → Tailwind'de **tanımsız** renk (sessizce stilsiz kalıyordu) →
  `rose` ile değiştirildi.
- Kısa profil bilgisi artık `bio` alanını kullanıyor (önce `careerGoal`'a düşüyordu).
- Sol profil kartı mobilde de görünüyor (`hidden lg:block` kaldırıldı).
- Erişilebilirlik: `aria-pressed` (filtre/kaydet), avatar `alt=""` (dekoratif).

## Değişen dosyalar

| Dosya | Değişiklik |
|---|---|
| `src/utils/scoring.ts` | null-safe `normalizeStudent` + genişletilmiş imzalar |
| `src/lib/profileStore.ts` | `toStudentProfile` export (null-safe) |
| `src/components/AllOpportunities.tsx` | infinite scroll, sidebar, responsive, a11y |
| `src/components/AuthDashboard.tsx` | `initialTab` prop + `DashTab` export |
| `src/App.tsx` | `dashInitialTab` state, `handleOpenDashboardProfile`, `handleGoToDashboard` |
| `src/data/opportunities.ts` | +21 mock fırsat (11 → 32) |

## Refero sapması (GSD-ARCHITECTURE §2)

Refero MCP bu oturumda **bağlı değildi**; `refero_search_styles` / `refero_search_screens`
çağrılamadı ve Refero skill'i kurulu değildi. Sahte referans URL'si üretilmedi. Tasarım,
`STATE.md`'de kilitli **GoingT Bright Youth** kararına ve mevcut `--lb-*` token'larına
dayandırıldı; yeni görsel dil üretilmedi. Refero bağlanırsa SPEC'e referans görselleri
eklenmelidir.

## Takip önerileri (bu fazda yapılmadı)

1. `getMissingDocuments` Türkçe `'transkript'` arıyor, veri `'transcript'` tutuyor →
   eksik transkript hiç tespit edilmiyor. **Gerçek bir skorlama hatası.**
2. `opp-11` tanımsız skill id'leri (`linux_bash`, `docker`) kullanıyor.
3. `opp-4/5/6/7/9` `requiredDocuments` içinde skill id'si taşıyor.
4. `tsconfig.json`'da `strict` kapalı — bu fazdaki çökme tam da bu yüzden kaçmıştı.
5. `.planning/PHASE-01-PLAN.md` kökte duruyor; GSD-ARCHITECTURE aktif faz dokümanlarının
   kökte olmamasını şart koşuyor. Ayrıca `ROADMAP.md` hâlâ v1.0 fazlarını listeliyor
   ama `STATE.md` v5.0 diyor — roadmap/state uyumsuz.
