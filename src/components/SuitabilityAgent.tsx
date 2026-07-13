import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Cpu, RefreshCw, Sparkles } from 'lucide-react';
import type { CategoryKey, Opportunity } from '../types';
import { CATEGORY_META, CATEGORY_NAV_ORDER } from '../data/categories';
import { predictForCategory, type StudentAppProfile } from '../lib/profileStore';
import { generateSuitabilityNarrative, type SuitabilityBreakdownItem } from '../utils/gemini';

interface SuitabilityAgentProps {
  profile: StudentAppProfile | null;
  opportunities: Opportunity[];
  onCompleteProfile: () => void;
}

const RING = (pct: number) => `conic-gradient(var(--lb-emerald) ${pct}%, var(--lb-stroke) 0)`;

export default function SuitabilityAgent({ profile, opportunities, onCompleteProfile }: SuitabilityAgentProps) {
  const [narrative, setNarrative] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const breakdown = useMemo(() => {
    if (!profile) return [] as { key: CategoryKey; pct: number; level: string; matching: number; total: number; blurb: string }[];
    return CATEGORY_NAV_ORDER.map((key) => {
      const p = predictForCategory(key, profile, opportunities);
      return { key, pct: p.eligibilityPct, level: p.level, matching: p.matchingCount, total: p.totalInCategory, blurb: p.blurb };
    });
  }, [profile, opportunities]);

  const items: SuitabilityBreakdownItem[] = breakdown.map((b) => ({ category: CATEGORY_META[b.key].shortLabel, pct: b.pct, level: b.level, matching: b.matching }));
  const profileReady = !!profile && !!profile.university && profile.gpa > 0;

  async function analyze() {
    if (!profileReady || !profile) return;
    setAnalyzing(true);
    try {
      const text = await generateSuitabilityNarrative(
        { fullName: profile.fullName, university: profile.university, department: profile.department, gpa: profile.gpa, year: profile.year, careerGoal: profile.careerGoal, interests: profile.interests, hasCv: profile.documents.cv, bio: profile.bio },
        items,
      );
      setNarrative(text);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <section className="lb-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><Cpu className="h-5 w-5" /></span>
          <div>
            <h2 className="display-font text-base font-bold lb-ink">Uygunluk Agent'ı</h2>
            <p className="text-xs lb-muted">İlgi, başarı, bilgi ve CV'ni inceleyip uygunluk derecesi gösterir.</p>
          </div>
        </div>
        <span className="lb-pill lb-pill-lime"><Sparkles className="h-3 w-3" /> AI</span>
      </div>

      {!profileReady ? (
        <div className="lb-dash-empty mt-4">
          <p className="lb-dash-empty-title">Profilini tamamla, agent çalışsın.</p>
          <p className="lb-dash-empty-sub">Üniversite, bölüm, GNO ve CV'ni ekleyince her kategori için uygunluk yüzden hesaplanır.</p>
          <button type="button" onClick={onCompleteProfile} className="lb-btn lb-btn-primary mt-4 !py-2">Profili tamamla <ArrowRight className="h-4 w-4" /></button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={analyze} className="lb-btn lb-btn-primary !py-2 text-sm" disabled={analyzing}>
              {analyzing ? 'Analiz ediliyor…' : 'Profilini analiz et'} {!analyzing && <RefreshCw className="h-4 w-4" />}
            </button>
            {narrative && <span className="lb-pill lb-pill-emerald"><Sparkles className="h-3 w-3" /> Hazır</span>}
          </div>
          {narrative && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="lb-card-tint mt-3 rounded-[16px] p-4">
              <p className="text-sm leading-6 lb-ink-soft">{narrative}</p>
            </motion.div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {breakdown.map((b) => {
              const m = CATEGORY_META[b.key];
              const Ic = m.icon;
              const pill = b.pct >= 65 ? 'lb-pill-emerald' : b.pct >= 40 ? 'lb-pill-amber' : 'lb-pill-coral';
              return (
                <div key={b.key} className="flex items-start gap-3 rounded-[16px] border border-[var(--lb-stroke)] bg-[var(--lb-surface)] p-3.5">
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full" style={{ background: RING(b.pct) }}>
                    <span className="absolute inset-[5px] rounded-full bg-[var(--lb-surface)]" />
                    <span className="relative display-font text-sm font-bold lb-ink">{b.pct}</span>
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5"><Ic className="h-3.5 w-3.5 text-[var(--lb-emerald)]" /><p className="text-sm font-bold lb-ink">{m.label}</p></div>
                    <p className="mt-0.5 text-xs lb-muted">{b.matching}/{b.total} eşleşen · <span className={`lb-pill ${pill} !py-0.5 !text-[0.6rem]`}>{b.level}</span></p>
                    <p className="mt-1.5 text-xs leading-5 lb-ink-soft">{b.blurb}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
