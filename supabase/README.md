# Supabase Setup

Bu klasör dashboard için Supabase iskeletini tutar.

## Dosyalar

- `migrations/20260611_init.sql` - profile, opportunity ve application tabloları

## Kurulum

1. Supabase projesi oluştur.
2. `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` değerlerini `.env.local` içine ekle.
3. Migration dosyasını Supabase SQL Editor'da çalıştır.

## Not

Frontend bağlantısı şu anda [src/lib/supabase.ts](../../src/lib/supabase.ts) dosyasından yapılır.
