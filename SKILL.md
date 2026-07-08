---
name: firsat-kacirma-radari
description: >
  Fırsat Kaçırma Radarı projesi için agent çalışma kılavuzu. Bu projede tip
  tanımları, skorlama, mock data, Gemini entegrasyonu ve kart/dashboard
  bileşenleriyle çalışırken uygulanır.
---

# Fırsat Kaçırma Radarı — Agent Skill

## 1. Veri Modeli

- `Opportunity` ve `StudentProfile` alanları canonical şekliyle kullanılmalı
- Eski alan adları varsa geri uyumluluk korunmalı

## 2. Skorlama

- Fit, risk ve priority hesapları `src/utils/scoring.ts` üzerinden yürümeli
- Öncelik formülü: `fitScore * 0.5 + (100 - riskScore) * 0.3 + careerImpactScore * 10 * 0.2`

## 3. Gemini

- Tüm AI çağrıları `src/utils/gemini.ts` ile yapılmalı
- Backend proxy `server.js` içinde `/api/gemini`

## 4. Mock Data

- Fırsatlar gerçekçi kurum ve deadline mantığıyla üretilmeli
- Belgeler, beceriler ve bölüm eşleşmeleri anlamlı olmalı

## 5. UI

- Yeni bileşenler sade ve okunaklı olmalı
- Mevcut React + Tailwind v4 düzeni korunmalı
