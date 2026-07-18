-- ═══════════════════════════════════════════════════════════════
-- Migration: 20260717 — Supabase Enhancements
-- Profil doluluk, ziyaret takibi, clerk_user_id sütunları
-- ═══════════════════════════════════════════════════════════════

-- 1) profiles: clerk_user_id (server.js zaten kullanıyor)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS clerk_user_id TEXT UNIQUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cv_filename TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profile_completeness SMALLINT DEFAULT 0;

-- 2) applications: clerk_user_id
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS clerk_user_id TEXT;

-- Unique constraint: clerk_user_id + opportunity_id (server.js upsert için)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE indexname = 'applications_clerk_opp_idx'
  ) THEN
    CREATE UNIQUE INDEX applications_clerk_opp_idx ON public.applications(clerk_user_id, opportunity_id);
  END IF;
END $$;

-- 3) Ziyaret edilen fırsatlar tablosu
CREATE TABLE IF NOT EXISTS public.user_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(clerk_user_id, opportunity_id)
);

ALTER TABLE public.user_visits ENABLE ROW LEVEL SECURITY;

-- RLS policies — service-role bypass ile server.js yazar, herkes okuyabilir
CREATE POLICY "Public can read visits" ON public.user_visits
  FOR SELECT USING (true);

CREATE POLICY "Authenticated can insert visits" ON public.user_visits
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can update visits" ON public.user_visits
  FOR UPDATE USING (true);
