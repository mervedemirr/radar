# Phase 06 — Üye Giriş Yönlendirmesi + Sohbet Bilgi Zenginleştirme — SUMMARY

**Tarih:** 2026-07-16
**Durum:** Complete (tsc + vite build temiz)

## Kullanıcı isteği

1. **Üye / oturumu açık kullanıcı landing'de başlamasın**, doğrudan
   "Tüm Fırsatlar" akışıyla açılsın.
2. **ChatWidget** gerçek bir konuşma gibi ve **bilgi açısından** gelişsin.

## Değişiklikler

### `src/App.tsx` — üye başlangıç yönlendirmesi
- `useAuth()`'tan `isReady` alındı; `useRef` eklendi.
- Tek-seferlik yönlendirme effect'i: `isReady` olduğunda oturum açıksa ve
  hâlâ açılış ekranı `landing` ise `currentView → 'all-opportunities'`
  (legacy demo `dashboard`'ı ezmez; `v === 'landing'` guard'ı ile). Origin
  `'auth-dashboard'` → "Geri" tuşu üyeyi dashboard'a götürür.
- `authReturnView` tipine `'all-opportunities'` eklendi ve varsayılan bu yapıldı.
  `handleGoToLogin` (landing/akış "Giriş Yap") artık `authReturnView`'ı
  `'all-opportunities'` set ediyor → **giriş sonrası da landing değil akış**.
- `handleAuthed` ve login-return effect'i, `all-opportunities`'e dönüşte
  `allOppsOrigin='auth-dashboard'` ayarlıyor (Geri tutarlılığı).
- Portal login (`handleLoginFromPortal → 'category'`) ve profil düzenleme
  (`handleOpenDashboardProfile → 'auth-dashboard'`) yolları korundu.

### `src/utils/gemini.ts` — bilgi tabanı + çok turlu sohbet
- Yeni `ChatTurn` tipi export edildi.
- `ASSISTANT_SYSTEM` grounding promptu: erişim/kayıt akışı, fit ağırlıkları
  (bölüm %25, GNO %20, sınıf %15, dil %15, kariyer %15, beceri %10), risk/öncelik,
  belgeler, "Tüm Fırsatlar" akışı, dashboard sekmeleri — "uydurma" kısıtıyla.
- `chatWithAssistant(message, history, context)` artık son 6 turu bağlam olarak
  taşıyor (gerçek konuşma sürekliliği); `maxTokens` 220 → 340.
- `localReply` fallback'i genişletildi: risk/son tarih, yarışma, akademik,
  dashboard, profil/belge, "tüm fırsatlar" dalları eklendi (API yokken de bilgili).

### `src/components/ChatWidget.tsx` — sohbet UX
- Mesaj geçmişi `ChatTurn[]` olarak `chatWithAssistant`'a geçiriliyor.
- `SUGGESTIONS` hazır soru chip'leri: son mesaj asistandansa ve yazmıyorken
  input üstünde yatay kaydırmalı satır; tıklayınca gönderiyor.
- Selamlama metni güncellendi (hazır sorulara yönlendirir).
- Çift kenarlık önlendi (chip satırı varken form `border-t` gizli).

## Doğrulama
- `npx tsc --noEmit` → temiz.
- `npx vite build` → başarılı (mevcut chunk-size uyarıları ilgisiz).
- **Tarayıcı UAT bekliyor:** (a) oturumu açık kullanıcı ile uygulamayı aç →
  Tüm Fırsatlar açılmalı; (b) sohbet çok turlu bağlamı korumalı, chip'ler çalışmalı.

## GSD-ARCHITECTURE uyumu / notlar
- **§2 Refero-First uygulanamadı:** `refero` skill'i ve Refero MCP ortamda yok
  (STATE.md Blockers ile tutarlı); UI değişikliği mevcut `lb-*` token'larına
  dayandırıldı, sahte referans üretilmedi. `gsd` skill'i de yok — lifecycle
  manuel izlendi.
- Gemini yanıtları `server.js` `/api/gemini` proxy'sinden geçmeye devam ediyor;
  API anahtarı frontend'e taşınmadı (CLAUDE.md ilkesiyle uyumlu).
