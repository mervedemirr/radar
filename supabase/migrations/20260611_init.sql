create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique,
  name text not null,
  university text not null,
  department text not null,
  grade smallint,
  gpa numeric(3,2),
  career_goal text,
  skills text[] not null default '{}',
  languages jsonb not null default '[]'::jsonb,
  soft_skills text[] not null default '{}',
  certifications text[] not null default '{}',
  preferred_types text[] not null default '{}',
  has_cv boolean not null default false,
  has_transcript boolean not null default false,
  completed_onboarding boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id text primary key,
  title text not null,
  organization text,
  company text not null,
  category text not null,
  source text not null,
  deadline timestamptz not null,
  is_online boolean not null default false,
  location text not null,
  description text not null,
  summary text,
  source_url text,
  original_url text,
  target_departments text[] not null default '{}',
  required_departments text[] not null default '{}',
  required_years smallint[] not null default '{}',
  min_gpa numeric(3,2),
  required_skills text[] not null default '{}',
  required_documents text[] not null default '{}',
  language_requirement text,
  career_impact_score smallint not null default 0,
  is_active boolean not null default true,
  difficulty text,
  ai_brief text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  opportunity_id text not null references public.opportunities(id) on delete cascade,
  status text not null check (status in ('applied', 'preparing', 'saved')),
  saved_at date not null default current_date,
  applied_at date,
  document_progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;

create policy "Public can read active opportunities"
  on public.opportunities
  for select
  using (is_active = true);

create policy "Users can read their profile"
  on public.profiles
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their profile"
  on public.profiles
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their profile"
  on public.profiles
  for update
  using (auth.uid() = user_id);

create policy "Users can read their applications"
  on public.applications
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their applications"
  on public.applications
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their applications"
  on public.applications
  for update
  using (auth.uid() = user_id);
