-- ═══════════════════════════════════════════════════════════════
-- Migration: 20260718 — Add Status to Opportunities Table
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'pending'));
