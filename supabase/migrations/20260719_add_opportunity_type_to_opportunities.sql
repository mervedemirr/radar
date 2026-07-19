-- ═══════════════════════════════════════════════════════════════
-- Migration: 20260719 — Add Opportunity Type to Opportunities Table
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS opportunity_type TEXT;
