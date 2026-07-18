# Phase 04 — Portal ↔ Tüm Fırsatlar Bağlantısı — SUMMARY

**Tarih:** 2026-07-16
**Durum:** Complete (tsc + vite build temiz)

## Problem

Kullanıcı raporu: "Geri tuşu portaldan Tüm Fırsatlar kısmına gidiş yok."
`CategoryPortal` (fırsat portalı) yalnızca Landing'e (logo tıklaması) ve
Dashboard'a gidebiliyordu; **portaldan `AllOpportunities` sayfasına giden
hiçbir bağlantı yoktu**. Ayrıca `allOppsOrigin` state'i sadece
`'landing' | 'auth-dashboard'` tutuyordu — portaldan gelinse bile "Geri"
tuşu portala dönemezdi.

## Değişiklikler

### `src/App.tsx`
- `allOppsOrigin` tipine `'category'` eklendi.
- `handleOpenAllOpportunities` origin parametresi `'category'` kabul edecek
  şekilde genişletildi.
- `AllOpportunities` `onBack`: origin `'category'` ise portala (`category`)
  dönüyor; aksi halde eski davranış (auth-dashboard / landing) korunuyor.
- `CategoryPortal`'a `onOpenAllOpportunities={() => handleOpenAllOpportunities('category')}`
  prop'u geçildi.

### `src/components/CategoryPortal.tsx`
- `onOpenAllOpportunities: () => void` prop'u eklendi (interface + destructure).
- Header'a "Tüm Fırsatlar" bağlantısı eklendi:
  - Desktop nav satırında `lb-nav-link` olarak (kategori linklerinin yanında).
  - Sağ kontrol grubunda `LayoutGrid` ikonlu `lb-btn-outline` buton (mobilde
    ikon-only, `sm`+ ekranda metinli) — her zaman görünür.

## Doğrulama

- `npx tsc --noEmit` → temiz.
- `npx vite build` → başarılı (mevcut chunk-size / dynamic-import uyarıları
  bu değişiklikle ilgisiz, önceden vardı).

## Navigasyon geri-tuşu denetimi (sayfa sayfa)

| View | Geri davranışı | Durum |
|------|----------------|-------|
| landing | kök | — |
| login | `onBack` → landing | ✓ |
| category | logo → landing + yeni "Tüm Fırsatlar" bağlantısı | ✓ (bu faz) |
| all-opportunities | "← Geri" butonu, artık origin-aware (portala döner) | ✓ (bu faz) |
| auth-dashboard | kendi navigasyonu | ✓ |
| profile-settings | `onBack` → dashboard/landing | ✓ |

## Notlar (GSD-ARCHITECTURE uyumu)

- **§2 Refero-First uygulanamadı:** `refero` skill'i ve Refero MCP
  (`refero_search_styles` / `refero_search_screens`) bu ortamda kurulu değil
  (STATE.md Blockers ile tutarlı). Sahte referans üretilmedi; mevcut
  `lb-*` token'ları ve GoingT Bright Youth teması korundu.
- **gsd skill** de bu ortamda mevcut değil; GSD lifecycle manuel izlendi.
