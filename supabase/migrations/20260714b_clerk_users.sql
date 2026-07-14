-- Clerk kullanıcı kayıtları (login/signup anında Supabase'e düşer)
-- profiles tablosu zengin öğrenci profili içindir (doldurulunca yazılır);
-- bu tablo ise "Clerk'te kim var, Supabase'de de olsun" kaydıdır.
create table if not exists public.users (
  id              uuid primary key default gen_random_uuid(),
  clerk_user_id   text unique not null,
  email           text,
  full_name       text,
  avatar_url      text,
  role            text not null default 'user' check (role in ('admin','user')),
  created_at      timestamptz not null default now(),
  last_sign_in_at timestamptz
);

alter table public.users enable row level security;

-- Kullanıcı yalnızca kendi satırını okur (server service-role ile yazdığı için
-- anon client yalnızca select yapar; yazma server.js üzerindedir).
create policy "read own clerk user"
  on public.users for select
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true));