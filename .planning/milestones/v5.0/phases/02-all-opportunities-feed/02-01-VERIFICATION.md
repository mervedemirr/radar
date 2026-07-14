# Phase 02 — Verification

**Date:** 2026-07-14
**Result:** PASS (2 pre-existing data uyumsuzluğu raporlandı, bu fazın kapsamı dışında)

## 1. Build & typecheck

| Kontrol | Komut | Sonuç |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | ✅ exit 0, hata yok |
| Production build | `npx vite build` | ✅ 2155 modül, 4.57s |
| Dev server | `vite --port=3111` | ✅ HTTP 200, `AllOpportunities.tsx` temiz transform, log'da hata yok |

> Not: "chunk > 500 kB" ve "auth.tsx dynamic+static import" uyarıları **önceden vardı**,
> bu fazdan kaynaklanmıyor.

## 2. Regresyon: çıkış yapmış kullanıcı çökmesi (kritik)

**Bulgu:** `normalizeStudent()` içinde `student.department` guard'sız okunuyordu.
`tsconfig.json`'da `strict` **kapalı** olduğu için TypeScript bunu yakalamadı.
`AllOpportunities` çıkış yapmış kullanıcıda `calcFitScore(memberProfile ?? undefined, opp)`
çağırıyordu → `undefined.department` → **beyaz ekran**.

Yani "Daha Fazlasını Gör" butonu, üye olmayan kullanıcıda sayfayı çökertiyordu —
tam da bu fazın bağladığı akış.

**Reprodüksiyon (fix öncesi):**
```
CRASH CONFIRMED: TypeError: Cannot read properties of undefined (reading 'department')
```

**Fix:** `normalizeStudent` artık `StudentProfile | null | undefined` kabul ediyor ve
`EMPTY_STUDENT` nötr tabanına düşüyor. Public scorer imzaları da genişletildi.
`profileStore.toStudentProfile` export edildi (null-safe).

**Fix sonrası (gerçek modüller `tsx` ile çalıştırıldı):**
```
  PASS  calcFitScore(null, opp) does not throw
  PASS  calcFitScore(undefined, opp) does not throw
  PASS  toStudentProfile(null) returns null (no crash)
  PASS  real profile yields a sane 0-100 score   (score = 75)
```

## 3. Veri seti bütünlüğü (32 aktif fırsat)

| Kontrol | Sonuç |
|---|---|
| Tekrarlanan id yok | ✅ |
| Deadline'lar geçerli tarih | ✅ |
| `careerImpact` 1–10 aralığında | ✅ |
| `minGpa` / `minGPA` (canonical/legacy) tutarlı | ✅ |
| Sonsuz kaydırma derinliği | ✅ 32 aktif → 6 sayfa (PAGE_SIZE=6) |
| Kategori dağılımı | staj 7, burs 6, sertifika 6, hackathon 5, akademik 4, yarışma 4 |

## 4. Sidebar veri kontrolü

| Kontrol | Sonuç |
|---|---|
| Yaklaşan son tarihler dolu ve sıralı | ✅ TÜBİTAK (2g), Cumhurbaşkanlığı İK (4g), Akbank/Kodluyoruz (7g) |
| Radar AI önerileri (fit ≥ 50) boş değil | ✅ GDG Türkiye %85, İş Bankası %83, Cumhurbaşkanlığı İK %80 |
| Çıkış yapmışta uyum skoru gösterilmiyor, çökmüyor | ✅ |

## 5. Raporlanan — bu fazda düzeltilmedi (pre-existing)

Bunlar **mevcut** kayıtlarda, yeni eklenenlerde değil. Sessizce değiştirilmedi:

- `opp-11` → `requiredSkills` içinde `linux_bash`, `docker` var ama bunlar
  `SKILL_CATEGORIES` içinde tanımlı değil → skill-gap analizinde asla eşleşmez.
- `opp-4, opp-5, opp-6, opp-7, opp-9` → `requiredDocuments` içinde `linkedin_opt` /
  `motivasyon_mektubu` var; bunlar belge anahtarı değil skill id'si.
  (Bugün zararsız: `getMissingDocuments` yalnızca `cv` / `transkript` substring'i arıyor.)
- Ek bulgu: `getMissingDocuments` Türkçe `'transkript'` arıyor ama veri İngilizce
  `'transcript'` tutuyor → eksik transkript **hiçbir zaman** tespit edilmiyor.

## 6. Doğrulanamayan

Tarayıcıda tıklama bazlı UAT yapılmadı: bu ortamda Playwright/Puppeteer kurulu değil ve
tarayıcı indirmek kullanıcı onayı gerektirir. Scroll/observer davranışı ve responsive
kırılımlar **görsel olarak** teyit edilmedi; mantık, veri ve derleme seviyesinde doğrulandı.
