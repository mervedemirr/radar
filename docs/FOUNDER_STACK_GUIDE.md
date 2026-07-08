# Founder Stack Guide

Bu proje su anda UI acisindan hazir, ama kalici veri ve 7/24 izleme icin `localStorage` yerine Supabase tabanli bir operasyon omurgasina gecmeli.

## 1. Supabase'i baglama

1. Supabase'de yeni bir proje ac.
2. `supabase/migrations` klasorundeki SQL dosyalarini calistir.
3. `.env` dosyasina su degiskenleri ekle:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

4. Kullanici verisi icin mutlaka Auth ac.
5. Tarayici tarafinda sadece publishable key kullan; service role key'i client'a koyma.

## 2. Kullanici verisi hangi dataset'te tutulmali?

- `profiles`: ogrenci profili, GNO, hedef, belge durumu
- `applications`: kaydetti, hazirlaniyor, basvuruldu pipeline'i
- `opportunities`: normalize edilmis firsat kayitlari
- `api_sources`: resmi API / RSS / scraper registry
- `source_sync_runs`: her taramanin logu
- `agent_alerts`: hata, latency ve deadline alarm kayitlari

## 3. Guncel API'leri hangi sayfada tutmali?

UI tarafinda ayri bir kurucu / admin sayfasinda:

- Kaynak adi
- Kaynak tipi
- Base URL
- Dokumantasyon linki
- Son kontrol zamani
- Health status
- Ortalama latency
- Son eklenen kayit sayisi

Bu ekrani urun icinde tutmak daha iyi, cunku agent loglariyla ayni yerde okunur.

## 4. 7/24 calisan agent nasil kurulmali?

UI icinde degil, arka plan isleyicisi olarak:

- Scheduler / cron
- Supabase Edge Functions veya ayri Node worker
- Her kaynak icin farkli periyot
- Parser sonucu dusuk confidence ise manuel inceleme kuyrugu
- Hata olursa `agent_alerts` tablosuna kayit + bildirim

Onerilen akış:

1. Scheduler kaynagi tetikler.
2. Worker endpoint'i pingler.
3. Veri cekilir ve normalize edilir.
4. Firsatlar `opportunities` tablosuna upsert edilir.
5. Sonuc `source_sync_runs` tablosuna yazilir.
6. Hata varsa `agent_alerts` tablosuna kritik kayit acilir.

## 5. Sonraki teknik adimlar

- Supabase Auth ekranini ekle
- `localStorage` kullanan App state'ini Supabase read/write ile degistir
- Admin panelindeki API registry'yi Supabase'den besle
- Agent tarafini Edge Function veya ayri worker repo olarak ayir
