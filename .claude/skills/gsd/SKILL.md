---
name: gsd
description: >
  Get Shit Done (GSD) — bu projenin zorunlu planlama/uygulama yaşam döngüsü. Bir
  özellik, düzeltme veya faz üzerinde çalışırken; ".planning" altında SPEC/PLAN/
  VERIFICATION/UAT/SUMMARY dokümanları üretirken; milestone/faz geçişlerinde
  ROADMAP.md ve STATE.md güncellerken kullan. GSD-ARCHITECTURE.md kurallarını
  uygular ve UI işlerinde Refero-First adımını ("refero-design" skill + Refero MCP)
  tetikler. Tetikleyiciler: "gsd", "faz", "phase", "spec yaz", "plan", "milestone",
  "roadmap", "state güncelle", "get shit done".
---

# GSD — Get Shit Done Yaşam Döngüsü

Bu skill, `GSD-ARCHITECTURE.md` dosyasındaki kuralları operasyonel hale getirir.
Her iş, aşağıdaki yaşam döngüsüne sadık kalınarak yapılır.

## 1. Yaşam Döngüsü

```
Discuss → 0X-SPEC.md → 0X-0Y-PLAN.md → Execute (kod)
        → 0X-VERIFICATION.md → 0X-UAT.md → 0X-0Y-SUMMARY.md → Archive
```

Adımlar:
1. **Discuss** — Kapsamı ve kabul kriterlerini netleştir. Belirsizse kullanıcıya sor.
2. **SPEC** — `<faz>/0X-SPEC.md`: problem, kapsam, kabul kriterleri, UI ise Refero referansları.
3. **PLAN** — `<faz>/0X-0Y-PLAN.md`: dosya dosya değişiklik planı, sıra, riskler.
4. **Execute** — Kodu uygula. Küçük, okunur commit'lenebilir adımlar.
5. **VERIFICATION** — `tsc --noEmit` + `vite build` + varsa testler; sonucu `0X-VERIFICATION.md`.
6. **UAT** — Uçtan uca senaryo(lar); tarayıcı kontrolü gerekiyorsa belirt.
7. **SUMMARY** — `<faz>/0X-0Y-SUMMARY.md`: ne değişti, doğrulama, notlar/bloklar.
8. **Archive** — `ROADMAP.md` kutusunu işaretle, `STATE.md`'ye tarihli girdi ekle.

## 2. Klasör Kuralı (ZORUNLU)

Aktif faz dokümanları yalnızca aktif milestone altında:
```
.planning/milestones/<version>/phases/<NN>-<isim>/
```
Fazları asla `.planning/phases/` köküne koyma. Milestone kapanışında `ROADMAP.md`
ve `REQUIREMENTS.md` `.planning/milestones/` altına `<version>-*` olarak arşivlenir.

## 3. Her Faz Sonunda

- `.planning/STATE.md` → "Last activity" ve tarihli faz girdisi güncellenir.
- `.planning/ROADMAP.md` → ilgili faz kutusu işaretlenir.
- Değişiklik UI içeriyorsa **Refero-First** uygulanmış olmalı (bkz. §4).

## 4. Refero-First (UI/UX işleri)

Herhangi bir görsel/layout/komponent kararı ÖNCESİNDE:
1. `refero-design` skill'ini çağır (kurulu).
2. Refero MCP mevcutsa `refero_search_styles` / `refero_search_screens` ile referans kilitle.
3. Seçilen referansları faz `SPEC.md` / `UI-SPEC.md` içine (küçük resim/URL ile) yaz.
4. Refero MCP bağlı değilse: sahte referans ÜRETME; kararı mevcut tasarım token'larına
   (`lb-*`) ve `STATE.md`'de kilitli tema kararına dayandır ve bunu SUMMARY'de belirt.

## 5. Doğrulama Komutları (bu repo)

```
npx tsc --noEmit          # tip kontrolü
npx vite build            # prod build
```

Her ikisi de temiz geçmeden faz "Complete" işaretlenmez.

## 6. Kalite Kapıları

- "AI slop"tan kaçın: jenerik/ortalama görünüm yok; premium, tutarlı, erişilebilir.
- Geriye dönük uyumluluk: eski alan adları (legacy) korunur (bkz. CLAUDE.md).
- API anahtarı frontend'e taşınmaz; Gemini çağrıları `server.js` proxy'sinden geçer.
