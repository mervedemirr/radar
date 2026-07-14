# Phase 03 — Erişim Kapısı + Dashboard Navigasyonu + Görünür Marka Marquee (SUMMARY)

**Milestone:** v5.0 · **Date:** 2026-07-14 · **Status:** ✅ Complete

## Refero notu (GSD-ARCHITECTURE §2)

Refero MCP bu oturumda da **bağlı değil** (`.mcp.json` yok, skill dizini boş,
`refero_search_*` araçları kayıtlı değil). Uydurma referans üretilmedi. Tasarım yine
`STATE.md`'de kilitli **GoingT Bright Youth** kararına ve mevcut `--lb-*` token'larına
dayandırıldı. Yeni görsel dil eklenmedi — `AuthGateModal`, portalın hâlihazırdaki
kayıt kartı dilini (pulse ring + `Lock` + `lb-pill-neutral` + lime daire) yeniden kullanıyor.

## 1. Dashboard → "Tüm Fırsatlar" geçişi

`AuthDashboard` sol menüsüne (Yönetim Paneli'nin üstüne) **Tüm Fırsatlar** öğesi eklendi.
Sekme değil, ayrı sayfaya geçiş olduğu için `ArrowRight` ile işaretlendi.

- `AuthDashboard`: yeni `onOpenAllOpportunities` prop'u.
- `App.tsx`: `allOppsOrigin` state'i eklendi — "Geri" artık geldiğin yere dönüyor
  (dashboard'dan girdiysen dashboard'a, landing'den girdiysen landing'e).
- Çıkış yapılmışsa dashboard'a dönüş engellenip landing'e düşülüyor.

> Not: `onOpenAllOpportunities` doğrudan `onClick`'e bağlanmadı; aksi halde React
> click event'i `origin` parametresi olarak geçerdi. Arrow fonksiyonla sarıldı.

## 2. Üye olmayan tüm fırsatları göremez + detayda pencere

Yeni paylaşılan bileşen: **`src/components/AuthGateModal.tsx`**
(ESC ile kapanır, arka plan scroll'u kilitlenir, overlay tıklaması kapatır,
`role="dialog"` + `aria-modal`).

**Landing Page:**
- Marquee üye olmayana **6**, üyeye **12** fırsat gösteriyor (önce herkese 12).
- "Detay" tıklaması → üye değilse detay **açılmaz**, erişim penceresi çıkar.
- Hero kartı tıklaması → aynı kapıdan geçiyor.
- "Daha Fazlasını Gör" → üye değilse pencere çıkar (önce doğrudan akışa gidiyordu).

**Tüm Fırsatlar akışı:**
- Üye olmayan yalnızca **3 vitrin kartı** görüyor; sonsuz kaydırma tetiklenmiyor.
- Altında "+N fırsat daha seni bekliyor" kilit CTA'sı.
- "Detayları Gör" **ve** "Kaydet" kapıdan geçiyor (kaydetme anonim localStorage'a
  yazıyordu — artık yazmıyor).
- Sağ sidebar'daki üç tıklanabilir liste (trend / son tarihler / Radar AI) de kapıya bağlandı.
- **Yan bulgu:** üye olmayanda `hasMore=false` olduğu için "Akışın sonuna geldin ·
  32 fırsat" yanıltıcı mesajı çıkıyordu → `isSignedIn` şartına bağlandı.

## 3. Sola akan marka isimleri artık görünür

**Kök neden:** `.lb-marquee-item` üzerinde `filter: blur(2.5px); opacity: 0.55` vardı —
marka isimleri kasıtlı olarak buğuluydu. Ayrıca marquee `{isSignedIn && ...}` bloğunun
içindeydi, yani üye olmayan onu **hiç** görmüyordu.

- `filter: blur()` kaldırıldı, `opacity: 1`, renk `--lb-emerald` → `--lb-ink` (kontrast).
- Marquee `isSignedIn` bloğundan çıkarıldı → hackathon/burs/staj portallarında herkese görünür.
- Derinlik hâlâ kenar mask'i + arka plan gradyanıyla korunuyor.
- Üye olmayanın gördüğü **buğulu serpiştirilmiş** isimler (`lb-blur-name`) kasıtlı
  atmosfer öğesi olduğu için **dokunulmadı** — istenen "sola kayan" şerit ayrı.

## Doğrulama

`tsc --noEmit` temiz, `vite build` temiz. Ayrıca gerçek bileşenler esbuild + stub auth ile
`renderToString` edilip davranış doğrulandı (geçici harness çalıştıktan sonra silindi):

```
9 passed, 0 failed   — erişim kapısı (landing + akış)
7 passed, 0 failed   — marquee (hackathon/burs/staj, üye ve üye olmayan)
```

Doğrulananlar: üye olmayan akışta 3 kart + kilit CTA, uyum yüzdesi sızmıyor,
"Akışın sonuna geldin" çıkmıyor; üye 6 kart + kilit yok; landing üye olmayana 6, üyeye 12
fırsat; marquee her üç portalda ve her iki auth durumunda render ediliyor.

## Doğrulanamayan

Tarayıcıda tıklama UAT'si yapılmadı (Playwright/Puppeteer kurulu değil, tarayıcı indirmek
onay ister). Pencerenin **açılma** anı ve marquee'nin görsel okunurluğu SSR ile değil,
kod+render seviyesinde doğrulandı.

## Değişen dosyalar

| Dosya | Değişiklik |
|---|---|
| `src/components/AuthGateModal.tsx` | **yeni** — paylaşılan erişim penceresi |
| `src/components/LandingPage.tsx` | gate state, vitrin limiti, 2 tıklama kapısı, modal |
| `src/components/AllOpportunities.tsx` | vitrin limiti, kilit CTA, 5 tıklama kapısı, modal |
| `src/components/AuthDashboard.tsx` | `onOpenAllOpportunities` + menü öğesi |
| `src/components/CategoryPortal.tsx` | marquee auth bloğundan çıkarıldı |
| `src/index.css` | `.lb-marquee-item` blur kaldırıldı |
| `src/App.tsx` | `allOppsOrigin`, origin-aware geri, dashboard wiring |
