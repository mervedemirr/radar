-- v2.0: Kategori portalı kayıt formları
-- Her kategori (hackathon/burs/staj/bootcamp/etkinlik) portalına erişmeden önce
-- doldurulan kayıt formu buraya yazılır. Clerk auth kullanıcı id'si varsa bağlanır.

create table if not exists public.category_registrations (
  id            uuid primary key default gen_random_uuid(),
  -- Kullanıcı Clerk ile giriş yaptıysa Clerk user id; yoksa null (anonim kayıt)
  clerk_user_id text,
  category      text not null check (
                  category in ('hackathon','burs','staj','bootcamp','etkinlik')
                ),
  full_name     text not null,
  email         text not null,
  university    text,
  department    text,
  year          text,
  consent       boolean not null default false,
  created_at    timestamptz not null default now()
);

-- Bir kullanıcı aynı kategoriye birden fazla kez kayıt olmasın (clerk_user_id varsa)
create unique index if not exists category_registrations_user_category_uq
  on public.category_registrations (clerk_user_id, category)
  where clerk_user_id is not null;

-- E-posta + kategori bazında da benzersizlik (anonim kayıtlar için)
create unique index if not exists category_registrations_email_category_uq
  on public.category_registrations (lower(email), category);

-- Okuma/yazma politikaları (anonim ekleme + kendi kayıtlarını okuma)
alter table public.category_registrations enable row level security;

-- Herkes (anonim dahil) kayıt ekleyebilir
create policy "anyone_can_register"
  on public.category_registrations for insert
  to anon, authenticated
  with check (true);

-- Kullanıcı yalnızca kendi kayıtlarını okuyabilir (auth.uid() clerk_user_id ile eşleşirse)
create policy "read_own_registrations"
  on public.category_registrations for select
  to authenticated
  using (clerk_user_id = (auth.jwt() ->> 'sub'));
