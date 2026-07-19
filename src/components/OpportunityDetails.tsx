import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { Opportunity, StudentProfile } from '../types';
import { SKILL_CATEGORIES } from '../data/opportunities';
import {
  calculateCareerImpactScore,
  calculateMatchScore,
  calculateRisk,
  getDaysRemaining,
  getMissingDocuments,
  getMissingSkills,
  getSuitabilityJustification,
  getUniversitySocialProof,
} from '../utils/scoring';
import {
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  MapPin,
  Radar,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';

const SKILL_LABELS: Record<string, string> = Object.fromEntries(
  SKILL_CATEGORIES.flatMap((c) => c.skills.map((s) => [s.id, s.name])),
);
const skillLabel = (id: string): string => SKILL_LABELS[id.toLowerCase()] ?? id;

interface OpportunityDetailsProps {
  opportunity: Opportunity;
  student: StudentProfile;
  onClose: () => void;
  onToggleSave: (oppId: string) => void;
  isSaved: boolean;
}

function Req({ ok, label, value }: { ok: boolean; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-[14px] border border-[var(--lb-stroke)] bg-[var(--lb-surface)] px-3.5 py-2.5">
      <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${ok ? 'bg-[rgba(15,169,104,0.14)] text-[var(--lb-emerald)]' : 'bg-[rgba(239,83,80,0.12)] text-[var(--lb-danger)]'}`}>
        <CheckCircle2 className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[0.68rem] font-semibold uppercase tracking-wide lb-muted">{label}</p>
        <p className="truncate text-sm font-bold lb-ink">{value}</p>
      </div>
    </div>
  );
}

export default function OpportunityDetails({
  opportunity,
  student,
  onClose,
  onToggleSave,
  isSaved,
}: OpportunityDetailsProps) {
  const days = getDaysRemaining(opportunity.deadline);
  const risk = calculateRisk(opportunity.deadline);
  const match = calculateMatchScore(student, opportunity);
  const impact = calculateCareerImpactScore(student, opportunity);
  const missingDocs = getMissingDocuments(student, opportunity);
  const missingSkills = getMissingSkills(student, opportunity);
  const suitabilityJustification = getSuitabilityJustification(student, opportunity);
  const socialProof = getUniversitySocialProof(student?.university, opportunity.id);
  const [checklist, setChecklist] = useState<{ id: string; text: string; checked: boolean }[]>([]);

  useEffect(() => {
    const docNames: Record<string, string> = {
      cv: "CV'ni güncelle",
      transcript: 'Transkripti indir',
      portfolio: 'Portfolyo/GitHub vitrini ekle',
      linkedin: 'LinkedIn profilini düzenle',
      github: 'GitHub profilini bağla',
      motivasyon_mektubu: 'Motivasyon mektubunu hazırla',
    };
    const docTasks = opportunity.requiredDocuments.map((d) => ({
      id: `doc-${d}`,
      text: docNames[d] ?? `${d} belgesini hazırla`,
      checked: !missingDocs.some((x) => x.toLowerCase().includes(d.toLowerCase())),
    }));
    const skillTasks = opportunity.requiredSkills.slice(0, 4).map((s) => ({
      id: `skill-${s}`,
      text: `${skillLabel(s)} alanını tekrar et`,
      checked: !missingSkills.includes(s),
    }));
    setChecklist([
      ...docTasks,
      ...skillTasks,
      { id: 'review', text: 'Resmi başvuru sayfasını yeniden kontrol et', checked: false },
      { id: 'submit', text: 'Formu son gönderimden önce bir kez daha gözden geçir', checked: false },
    ]);
  }, [opportunity, missingDocs, missingSkills]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const matchLevel = match >= 65 ? 'Yüksek' : match >= 40 ? 'Orta' : 'Düşük';
  const matchPill = match >= 65 ? 'lb-pill-emerald' : match >= 40 ? 'lb-pill-amber' : 'lb-pill-coral';
  const urgencyPill = days <= 7 ? 'lb-pill-coral' : days <= 21 ? 'lb-pill-amber' : 'lb-pill-emerald';
  const gains = opportunity.requiredSkills.map(skillLabel);
  const extUrl = opportunity.originalUrl ?? opportunity.sourceUrl ?? '#';
  const isDeptOk =
    opportunity.requiredDepartments.length === 0 ||
    opportunity.requiredDepartments.some(
      (d) => d.toLowerCase().replace(/\s/g, '') === student.department.toLowerCase().replace(/\s/g, ''),
    );
  const isYearOk =
    !opportunity.requiredYears || opportunity.requiredYears.length === 0 || opportunity.requiredYears.includes(student.year);
  const isGpaOk = student.gpa >= (opportunity.minGPA ?? 0);
  const progress = checklist.filter((c) => c.checked).length;
  const goalMatch =
    opportunity.title.toLowerCase().includes(student.careerGoal.toLowerCase()) ||
    opportunity.description.toLowerCase().includes(student.careerGoal.toLowerCase());

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-[rgba(11,61,63,0.34)] backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        className="landing-bright flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px]"
        initial={{ y: 40, opacity: 0, scale: 0.99 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="relative shrink-0 border-b border-[var(--lb-stroke)] bg-[var(--lb-bg-lime-soft)] px-5 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`lb-pill ${urgencyPill}`}><CalendarClock className="h-3 w-3" /> {days < 0 ? 'Süre doldu' : `${days} gün`}</span>
                <span className="lb-pill lb-pill-neutral">{opportunity.difficulty}</span>
                <span className="lb-pill lb-pill-lime">Kariyer {opportunity.careerImpact}/10</span>
              </div>
              <h2 className="display-font mt-3 text-xl font-bold leading-tight lb-ink lb-text-balance sm:text-2xl">{opportunity.title}</h2>
              <p className="mt-1 text-sm font-semibold lb-muted">{opportunity.company}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Kapat" className="lb-btn lb-btn-ghost !px-2 !py-2 shrink-0"><X className="h-5 w-5" /></button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold lb-muted">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{opportunity.location}</span>
            <span className="inline-flex items-center gap-1"><Radar className="h-3.5 w-3.5" />{opportunity.isOnline ? 'Online' : 'Yüz yüze'}</span>
            <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{opportunity.deadline}</span>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {/* Match % */}
          <div className="lb-card-tint flex flex-col gap-3 rounded-[20px] p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--lb-surface)]">
                <span className="display-font text-xl font-bold lb-ink">{match}</span>
                <span className="absolute -bottom-0.5 text-[0.6rem] font-bold lb-muted">%</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[0.7rem] font-bold uppercase tracking-wide lb-muted">Sana uygunluk</p>
                <p className="display-font text-base font-bold lb-ink">{matchLevel} uyum</p>
                <p className="mt-0.5 text-xs lb-ink-soft">{missingDocs.length + missingSkills.length === 0 ? 'Eksik yok — başvurmaya hazırsın.' : `${missingDocs.length} belge + ${missingSkills.length} beceri eksik.`}</p>
              </div>
              <span className={`lb-pill ${matchPill} ml-auto self-start`}>{matchLevel}</span>
            </div>
            
            {/* AI Match Justification & Social Proof */}
            <div className="mt-1 border-t border-[rgba(11,61,63,0.08)] pt-3 text-xs leading-5 lb-ink-soft space-y-2">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-[var(--lb-emerald)] shrink-0 mt-0.5" />
                <p dangerouslySetInnerHTML={{ __html: suitabilityJustification.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-[var(--lb-ink)]">$1</strong>') }} />
              </div>
              {socialProof && (
                <div className="flex items-start gap-2 font-semibold text-[var(--lb-emerald)]">
                  <GraduationCap className="h-4 w-4 shrink-0 mt-0.5" />
                  <p dangerouslySetInnerHTML={{ __html: socialProof.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold">$1</strong>') }} />
                </div>
              )}
            </div>
          </div>

          {/* Duyurular */}
          <section className="mt-5">
            <h3 className="display-font flex items-center gap-2 text-sm font-bold lb-ink"><Sparkles className="h-4 w-4 text-[var(--lb-emerald)]" /> Duyurular</h3>
            <div className="lb-card mt-2.5 p-4">
              <p className="text-sm leading-6 lb-ink-soft">{opportunity.aiBrief ?? opportunity.description.slice(0, 180)}</p>
              <p className="mt-2 text-xs font-semibold lb-muted">Son başvuru: {opportunity.deadline} · Aciliyet: {risk.level}</p>
            </div>
          </section>

          {/* Açıklama */}
          <section className="mt-5">
            <h3 className="display-font flex items-center gap-2 text-sm font-bold lb-ink"><Target className="h-4 w-4 text-[var(--lb-emerald)]" /> Açıklama</h3>
            <p className="mt-2.5 text-sm leading-6 lb-ink-soft">{opportunity.description}</p>
          </section>
          {/* Gereklilikler */}
          <section className="mt-5">
            <h3 className="display-font flex items-center gap-2 text-sm font-bold lb-ink"><ClipboardList className="h-4 w-4 text-[var(--lb-emerald)]" /> Gereklilikler</h3>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <Req ok={isDeptOk} label="Bölüm" value={opportunity.requiredDepartments.length ? opportunity.requiredDepartments.slice(0, 2).join(', ') : 'Tüm bölümler'} />
              <Req ok={isYearOk} label="Sınıf" value={opportunity.requiredYears && opportunity.requiredYears.length ? `${opportunity.requiredYears.join(', ')}. sınıf` : 'Tüm sınıflar'} />
              <Req ok={isGpaOk} label="Min. GNO" value={(opportunity.minGPA ?? 0).toFixed(2)} />
              <Req ok={missingDocs.length === 0} label="Belgeler" value={opportunity.requiredDocuments.length ? opportunity.requiredDocuments.join(', ') : 'Belge yok'} />
            </div>
            {missingSkills.length > 0 && (
              <div className="relative z-10 mt-2.5 rounded-[14px] border border-[var(--lb-stroke)] bg-[var(--lb-surface)] px-3.5 py-2.5">
                <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Eksik beceriler</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5 pointer-events-auto">{missingSkills.map((s) => <span key={s} className="lb-pill lb-pill-coral">{skillLabel(s)}</span>)}</div>
              </div>
            )}
          </section>

          {/* Kazanımlar */}
          <section className="mt-5">
            <h3 className="display-font flex items-center gap-2 text-sm font-bold lb-ink"><TrendingUp className="h-4 w-4 text-[var(--lb-emerald)]" /> Sana kazandıracağı şeyler</h3>
            <div className="lb-card mt-2.5 p-4 relative z-10">
              <div className="flex flex-wrap gap-1.5">{gains.length ? gains.map((g) => <span key={g} className="lb-pill lb-pill-emerald">{g}</span>) : <span className="text-sm lb-muted">Genel network ve takım deneyimi.</span>}</div>
              <p className="mt-3 text-xs leading-5 lb-ink-soft">Kariyer etkisi <strong className="lb-ink">{impact}/100</strong> — {goalMatch ? `${student.careerGoal} hedefinle doğrudan örtüşüyor.` : 'profilini zenginleştiren bir deneyim.'}</p>
            </div>
          </section>

          {/* Checklist */}
          <section className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="display-font flex items-center gap-2 text-sm font-bold lb-ink"><CheckCircle2 className="h-4 w-4 text-[var(--lb-emerald)]" /> Hazırlık checklist</h3>
              <span className="lb-pill lb-pill-neutral">{progress}/{checklist.length}</span>
            </div>
            <div className="mt-2.5 grid gap-2">
              {checklist.map((t) => (
                <button key={t.id} type="button" onClick={() => setChecklist((c) => c.map((x) => (x.id === t.id ? { ...x, checked: !x.checked } : x)))} className="relative z-10 flex items-start gap-3 rounded-[14px] border border-[var(--lb-stroke)] bg-[var(--lb-surface)] px-3.5 py-3 text-left cursor-pointer transition hover:border-[var(--lb-stroke-strong)]">
                  <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${t.checked ? 'border-[rgba(15,169,104,0.3)] bg-[rgba(15,169,104,0.14)] text-[var(--lb-emerald)]' : 'border-[var(--lb-stroke-strong)] text-transparent'}`}><CheckCircle2 className="h-3.5 w-3.5" /></span>
                  <span className={`text-sm leading-5 ${t.checked ? 'lb-muted line-through' : 'lb-ink-soft'}`}>{t.text}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <div className="shrink-0 border-t border-[var(--lb-stroke)] bg-[var(--lb-surface)] px-5 py-4 sm:px-7">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={() => onToggleSave(opportunity.id)} className={`lb-btn flex-1 ${isSaved ? 'lb-btn-outline' : 'lb-btn-primary'}`}>
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} /> {isSaved ? 'Kayıttan kaldır' : 'Bu fırsatı kaydet'}
            </button>
            <a href={extUrl} target="_blank" rel="noopener noreferrer" className="lb-btn lb-btn-outline flex-1">
              Asıl sayfaya git <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

