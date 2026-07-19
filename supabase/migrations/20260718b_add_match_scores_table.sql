-- ═══════════════════════════════════════════════════════════════
-- Migration: 20260718b — Add Match Scores Table
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.match_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  score SMALLINT NOT NULL CHECK (score >= 0 AND score <= 100),
  explanation TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(clerk_user_id, opportunity_id)
);

ALTER TABLE public.match_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read match_scores" ON public.match_scores
  FOR SELECT USING (true);

CREATE POLICY "Service-role can modify match_scores" ON public.match_scores
  FOR ALL USING (true);
