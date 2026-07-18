# Phase 07 — Uyum CTA Düzeltme + "Ana Sayfa" Navigasyonu — SUMMARY

**Tarih:** 2026-07-16
**Durum:** Complete (tsc + vite build temiz)

## Kullanıcı isteği
1. "Tüm Fırsatlar"da uyum göstergesinin yanında **"Giriş yap"** yazıyordu —
   yanlış tabir (zaten giriş yapmayan fırsatları göremiyor). Düzeltilsin.
2. **Dashboard** ve **Tüm Fırsatlar**'a **"Ana Sayfa"** ekle → landing'e gitsin.

## Değişiklikler

### `src/components/AllOpportunities.tsx`
- **Uyum CTA mantığı düzeltildi.** `fitScore === null` dalı artık:
  - **Üye (isSignedIn)** ama profil/skor yoksa → "Sana özel uyum yüzdesini gör
    → **Profili tamamla**" (`onOpenProfile`). Eski yanlış "Giriş yap" kaldırıldı.
  - **Üye değilse** → CTA hiç gösterilmiyor (`null`); sayfa zaten üst düzey
    "Giriş Yap / Kaydol" kapısı + kilit kartıyla yönlendiriyor.
- **Header'a "Ana Sayfa" butonu** (`Home` ikonu) eklendi; sağdaki boş
  spacer'ın yerine geçti (`onGoHome` → landing). Geri (sol) · başlık · Ana Sayfa (sağ).

### `src/components/AuthDashboard.tsx`
- Sidebar menüsüne **"Ana Sayfa"** nav item'ı (`Home` ikonu, `onGoHome` → landing),
  "Tüm Fırsatlar" bağlantısının hemen üstüne.

### `src/App.tsx`
- Her iki bileşene `onGoHome={() => setCurrentView('landing')}` geçildi.
- Not: tek-seferlik üye-giriş yönlendirmesi (Phase 06) zaten tetiklenmiş olduğu
  için "Ana Sayfa" ile landing'e dönen üye orada kalır (tekrar akışa atılmaz).

## Doğrulama
- `npx tsc --noEmit` → temiz.
- `npx vite build` → başarılı.
- **Tarayıcı UAT bekliyor.**

## Not: kapsam dışı gözlem (fix edilmedi)
`AuthDashboard.tsx` "Profil" sekmesinde (~satır 482-520) **"Becerilerim &
belgelerim" kartı, "İlgi alanların" `.map()` döngüsünün İÇİNDE** render ediliyor
(iç içe geçmiş JSX — muhtemelen hatalı bir düzenlemeden). Derleme geçiyor ama
kart, her ilgi alanı için tekrar ve yanlış konumda basılıyor. Kullanıcının bu
turdaki isteğinin dışında olduğu için dokunulmadı; ayrı bir fazda düzeltilmesi
önerilir.

## GSD / Refero notu
`refero`/`gsd` skill'leri ve Refero MCP ortamda yok (STATE.md Blockers ile
tutarlı). UI mevcut `lb-*` token'larına ve `lb-dash-nav-item` desenine
dayandırıldı; sahte referans üretilmedi.
