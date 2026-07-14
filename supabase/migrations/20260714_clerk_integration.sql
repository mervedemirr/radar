-- Clerk ↔ Supabase entegrasyonu (14.07.2026)
-- Clerk ile giriş yapan kullanıcıların verileri clerk_user_id üzerinden ilişkilendirilir.
-- server.js Supabase service-role key ile (RLS bypass) yazar; bu yüzden aşağıdaki
-- politikalar anon client için değil, doğruluk/ilerideki anon erişim içindir.

-- ── applications: clerk_user_id ekle ──
alter table public.applications add column if not exists clerk_user_id text;

-- Bir Clerk kullanıcısı aynı fırsatı birden fazla kez kaydedemesin
create unique index if not exists applications_clerk_opp_uq
  on public.applications (clerk_user_id, opportunity_id)
  where clerk_user_id is not null;

-- Anon/authenticated client yalnızca kendi (clerk_user_id) kayıtlarını görsün
create policy "read own clerk applications"
  on public.applications for select
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true));

create policy "insert own clerk applications"
  on public.applications for insert
  to anon, authenticated
  with check (clerk_user_id = current_setting('app.clerk_uid', true));

create policy "update own clerk applications"
  on public.applications for update
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true))
  with check (clerk_user_id = current_setting('app.clerk_uid', true));

create policy "delete own clerk applications"
  on public.applications for delete
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true));

-- ── profiles: clerk_user_id ekle ──
alter table public.profiles add column if not exists clerk_user_id text;
create unique index if not exists profiles_clerk_uq
  on public.profiles (clerk_user_id)
  where clerk_user_id is not null;

create policy "read own clerk profile"
  on public.profiles for select
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true));

create policy "insert own clerk profile"
  on public.profiles for insert
  to anon, authenticated
  with check (clerk_user_id = current_setting('app.clerk_uid', true));

create policy "update own clerk profile"
  on public.profiles for update
  to anon, authenticated
  using (clerk_user_id = current_setting('app.clerk_uid', true))
  with check (clerk_user_id = current_setting('app.clerk_uid', true));
