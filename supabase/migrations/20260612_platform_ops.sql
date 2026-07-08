create table if not exists public.api_sources (
  id text primary key,
  name text not null,
  type text not null check (type in ('official_api', 'rss', 'scraper', 'manual')),
  owner text not null,
  base_url text not null,
  docs_url text,
  auth_type text not null default 'none',
  healthcheck_url text,
  cadence_minutes integer not null default 60,
  status text not null default 'healthy' check (status in ('healthy', 'degraded', 'offline')),
  latency_ms integer,
  records_today integer not null default 0,
  next_sync_at timestamptz,
  last_checked_at timestamptz,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.source_sync_runs (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.api_sources(id) on delete cascade,
  status text not null check (status in ('success', 'warning', 'failed')),
  checked_at timestamptz not null default now(),
  finished_at timestamptz,
  latency_ms integer,
  records_found integer not null default 0,
  records_inserted integer not null default 0,
  error_message text,
  payload_summary jsonb not null default '{}'::jsonb
);

create table if not exists public.agent_alerts (
  id uuid primary key default gen_random_uuid(),
  source_id text references public.api_sources(id) on delete set null,
  severity text not null check (severity in ('info', 'warning', 'critical')),
  title text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'acknowledged', 'resolved')),
  created_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  resolved_at timestamptz
);

alter table public.api_sources enable row level security;
alter table public.source_sync_runs enable row level security;
alter table public.agent_alerts enable row level security;

create policy "Authenticated users can read api sources"
  on public.api_sources
  for select
  to authenticated
  using (true);

create policy "Authenticated users can read sync runs"
  on public.source_sync_runs
  for select
  to authenticated
  using (true);

create policy "Authenticated users can read alerts"
  on public.agent_alerts
  for select
  to authenticated
  using (true);
