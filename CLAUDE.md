# CLAUDE.md — Fırsat Kaçırma Radarı

Bu dosya, bu projede çalışan agent için kalıcı bağlam ve kuralları özetler.

## Proje Özeti

Fırsat Kaçırma Radarı, üniversite öğrencilerinin burs, staj, hackathon, yarışma, sertifika ve akademik fırsatları kaçırmasını önleyen karar destek sistemidir.

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS v4
- Motion
- Lucide React
- Gemini API (`gemini-3.5-flash`)
- Express proxy (`server.js`)

## Canonical Veri Yapıları

Opportunity tarafında tercih edilen alanlar:

- `organization`
- `targetDepartments`
- `minGpa`
- `requiredDocuments`
- `requiredSkills`
- `languageRequirement`
- `careerImpactScore`
- `isActive`
- `summary`

StudentProfile tarafında tercih edilen alanlar:

- `grade`
- `languages`
- `softSkills`
- `certifications`
- `preferredTypes`
- `hasCv`
- `hasTranscript`

Eski alan adları geri uyumluluk için korunabilir.

## Skorlama Kuralları

`src/utils/scoring.ts` içindeki hesaplamalar canonical kabul edilir.

- Fit: bölüm %25, GNO %20, sınıf %15, dil %15, kariyer hedefi %15, beceri %10
- Risk: son tarih, eksik belge ve sınırda GNO ile hesaplanır
- Öncelik: fit, risk ve kariyer etkisi birlikte değerlendirilir

## Gemini Akışı

- Frontend çağrıları `src/utils/gemini.ts` üzerinden yapılır
- Proxy endpoint `server.js` içindeki `/api/gemini` rotasıdır
- API anahtarı frontend'e taşınmaz

## Mock Veri İlkeleri

- Gerçekçi kurum adları kullan
- Son tarihler gelecekte olsun
- Belgeler ve skill gap mantığıyla uyumlu kayıtlar üret
- Gerektiğinde canonical alanlara ek olarak legacy alanları da doldur

## Çalışma Sırası

1. Tipleri güncelle
2. Mock veriyi ayarla
3. Skor ve gap fonksiyonlarını düzenle
4. Gemini yardımcılarını bağla
5. Bileşenleri bu yapıya göre geliştirmeye devam et
