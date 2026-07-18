import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { Opportunity, StudentProfile } from '../types';
import { PLATFORM_SOURCES } from '../data/platform';
import AuthGateModal from './AuthGateModal';
import { calcFitScore, calcRiskScore, calculateCareerImpactScore, calculateRisk, getDaysRemaining } from '../utils/scoring';
import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  Clock3,
  GraduationCap,
  LayoutGrid,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  User,
  Shield,
  Zap,
} from 'lucide-react';
import { CATEGORY_NAV_ORDER, CATEGORY_META } from '../data/categories';
import type { CategoryKey } from '../types';
import { useAuth } from '../lib/auth';

interface LandingPageProps {
  opportunities: Opportunity[];
  onStartOnboarding: () => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onGoToDashboard: () => void;
  onGoToProfile: () => void;
  onLogin: () => void;
  onLogout: () => void;
  onOpenCategory: (category: CategoryKey) => void;
  onOpenAllOpportunities: () => void;
  onGoToAdminDashboard: () => void;
  isAdminUser: boolean;
  hasProfile: boolean;
}

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: 'easeOut' as const },
};

const workflowSteps = [
  { title: 'Profilini oluştur', body: 'Bölüm, GNO ve belge durumunu girerek radarını kalibre et. 2 dakika sürer.', icon: GraduationCap },
  { title: 'Radar fırsatları puanlar', body: 'Sistem fit, risk ve kariyer etkisi sinyallerini tek bir skorda birleştirir.', icon: Sparkles },
  { title: 'Erken bildirim al', body: 'Deadline kritikleşmeden önce sonraki adımını net görürsün — hiçbir şey kaçmaz.', icon: CalendarClock },
];

const MOCK_PREVIEW_STUDENT: StudentProfile = {
  name: 'Demo Öğrenci',
  university: 'Samsun Ondokuz Mayıs Üniversitesi',
  department: 'Yönetim Bilişim Sistemleri',
  year: 3,
  grade: 3,
  gpa: 3.15,
  careerGoal: 'Data Analyst',
  skills: ['python', 'sql', 'excel', 'power_bi'],
  documents: { cv: true, transcript: true, portfolio: false, linkedin: true, github: true },
  interests: ['staj', 'burs', 'sertifika'],
  completedOnboarding: true,
};

const faqItems = [
  { question: 'Uygulama gerçekten ücretsiz mi?', answer: 'Evet, öğrenci kullanımı için temel özellikler tamamen ücretsizdir. Ek bir lisans ödemesi gerektirmez.' },
  { question: 'Verilerim (CV, transkript) nerede saklanıyor, güvenli mi?', answer: 'Profil ve belge durumun tarayıcında şifreli biçimde saklanır. Ham belge dosyaları iznin olmadan paylaşılmaz.' },
  { question: 'Hangi fırsat türlerini takip ediyorsunuz?', answer: 'Burs, staj, hackathon, yarışma, sertifika ve akademik programları sürekli tararız.' },
  { question: 'Nasıl kayıt olurum, üniversite maili şart mı?', answer: 'Kısa profil formunu doldurarak hemen başlayabilirsin. Üniversite maili zorunlu değil ama doğrulama için önerilir.' },
  { question: 'Bildirimler nasıl geliyor (e-posta / push)?', answer: 'Kritik deadline uyarıları e-posta ve uygulama içi bildirim olarak gelir. Push kanalı aktif olduğunda aynı akışa dahil edilir.' },
];

const trustBadges = [
  { icon: ShieldCheck, label: 'Ücretsiz' },
  { icon: Zap, label: '2 dakikada başla' },
  { icon: GraduationCap, label: 'Üni. maili şart değil' },
];

export default function LandingPage({
  opportunities,
  onStartOnboarding,
  onViewOpportunity,
  onGoToDashboard,
  onGoToProfile,
  onLogin,
  onLogout,
  onOpenCategory,
  onOpenAllOpportunities,
  onGoToAdminDashboard,
  isAdminUser,
  hasProfile,
}: LandingPageProps) {
  const { isSignedIn } = useAuth();
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);
  // Erişim penceresi: null = kapalı. { opp } = o fırsatın detayı istendi.
  // { opp: null } = "Daha Fazlasını Gör" istendi (belirli bir fırsat yok).
  const [gate, setGate] = useState<{ opp: Opportunity | null } | null>(null);
  const primaryCtaLabel = isSignedIn ? 'Tüm Fırsatları Gör' : 'Giriş Yap';
  const handlePrimaryCta = isSignedIn ? onOpenAllOpportunities : onLogin;

  /** Fırsat detayı üyeye özel. Üye değilse detay açılmaz, erişim penceresi çıkar. */
  const requestViewOpportunity = (opportunity: Opportunity) => {
    if (!isSignedIn) {
      setGate({ opp: opportunity });
      return;
    }
    onViewOpportunity(opportunity);
  };

  /** "Daha Fazlasını Gör" de üyeye özel — üye değilse önce erişim penceresi. */
  const requestAllOpportunities = () => {
    if (!isSignedIn) {
      setGate({ opp: null });
      return;
    }
    onOpenAllOpportunities();
  };

  const urgentOpps = useMemo(
    () => [...opportunities].filter((o) => getDaysRemaining(o.deadline) >= 0).sort((a, b) => getDaysRemaining(a.deadline) - getDaysRemaining(b.deadline)).slice(0, 3),
    [opportunities],
  );
  const featuredOpps = useMemo(
    () => [...opportunities].sort((a, b) => b.careerImpact - a.careerImpact).slice(0, 4),
    [opportunities],
  );
  // Üye olmayan tüm fırsatları göremez: akışta yalnızca kısa bir vitrin döner.
  const marqueeOpps = useMemo(
    () =>
      [...opportunities]
        .filter((o) => getDaysRemaining(o.deadline) >= 0)
        .sort((a, b) => b.careerImpact - a.careerImpact)
        .slice(0, isSignedIn ? 12 : 6),
    [opportunities, isSignedIn],
  );
  const topOpportunity = urgentOpps[0] ?? featuredOpps[0] ?? null;


  const previewMock = useMemo(() => {
    const opportunity = topOpportunity ?? featuredOpps[0] ?? null;
    if (!opportunity) return null;
    return {
      opportunityName: opportunity.title,
      organization: opportunity.organization ?? opportunity.company,
      deadline: opportunity.deadline,
      fitScore: calcFitScore(MOCK_PREVIEW_STUDENT, opportunity),
      riskScore: calcRiskScore(MOCK_PREVIEW_STUDENT, opportunity),
      careerImpactScore: calculateCareerImpactScore(MOCK_PREVIEW_STUDENT, opportunity),
      riskLevel: calculateRisk(opportunity.deadline).level,
    };
  }, [featuredOpps, topOpportunity]);

  const heroStats = [
    { label: 'Aktif fırsat', value: String(opportunities.length) },
    { label: 'Acil deadline', value: String(urgentOpps.length) },
    { label: 'Kaynak', value: String(PLATFORM_SOURCES.length) },
  ];

  const sourceStatusTone = (s: string) => (s === 'healthy' ? 'lb-pill-emerald' : s === 'degraded' ? 'lb-pill-amber' : 'lb-pill-coral');
  const sourceDotColor = (s: string) => (s === 'healthy' ? 'var(--lb-emerald)' : s === 'degraded' ? 'var(--lb-warning)' : 'var(--lb-danger)');
  const riskBadgeTone = (r: number) => (r >= 70 ? 'lb-pill-coral' : r >= 40 ? 'lb-pill-amber' : 'lb-pill-emerald');
  const categoryTone = (c: string) =>
    ({
      burs: 'lb-pill-lime',
      staj: 'lb-pill-emerald',
      hackathon: 'lb-pill-amber',
      etkinlik: 'lb-pill-coral',
      yarışma: 'lb-pill-lime',
      sertifika: 'lb-pill-emerald',
      akademik: 'lb-pill-neutral',
    }[c] ?? 'lb-pill-neutral');


  return (
    <div className="landing-bright min-h-[100dvh] overflow-hidden">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-[var(--lb-stroke)] bg-[rgba(247,250,244,0.82)] backdrop-blur-xl">
        <div className="lb-shell flex min-h-[72px] items-center justify-between gap-4 py-3">
          <a href="#" className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
              <Radar className="h-5 w-5" />
              <span className="lb-dot absolute -right-0.5 -top-0.5" style={{ background: 'var(--lb-emerald)' }} />
            </div>
            <div className="leading-tight">
              <p className="display-font text-[0.95rem] font-bold tracking-tight lb-ink">Fırsat Kaçırma Radarı</p>
              <p className="text-xs font-semibold lb-muted">Öğrenci fırsat radarı</p>
            </div>
          </a>
          <nav className="hidden items-center gap-6 lg:flex">
            {CATEGORY_NAV_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onOpenCategory(key)}
                className="lb-nav-link"
              >
                {CATEGORY_META[key].label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Admin-only: sadece demir.merve5570@gmail.com'a görünür */}
            {isSignedIn && isAdminUser && (
              <button
                type="button"
                onClick={onGoToAdminDashboard}
                className="lb-btn lb-btn-outline !px-3 border-[rgba(15,169,104,0.4)] text-[var(--lb-emerald)] hover:bg-[rgba(15,169,104,0.08)] !text-xs font-bold"
                title="Yönetici Paneli"
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Yönetici Paneli</span>
              </button>
            )}
            {isSignedIn ? (
              <>
                <button type="button" onClick={onOpenAllOpportunities} className="lb-btn lb-btn-outline !px-4">
                  <LayoutGrid className="h-4 w-4" /> Tüm Fırsatlar
                </button>
                <button type="button" onClick={onGoToProfile} className="lb-btn lb-btn-primary !px-4">
                  <User className="h-4 w-4" /> Profil
                </button>
              </>
            ) : (
              <button type="button" onClick={onLogin} className="lb-btn lb-btn-primary">
                Giriş Yap <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[520px] bg-[var(--lb-bg-lime)]" />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_70%_at_85%_30%,rgba(184,242,62,0.45),transparent_60%)]" />
        <div className="lb-shell relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: copy */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="lb-pill lb-pill-lime">
              <span className="lb-dot" style={{ background: 'var(--lb-emerald)' }} />
              Radar aktif · {opportunities.length} fırsat taranıyor
            </span>
            <h1 className="display-font mt-5 text-[clamp(2.4rem,5.4vw,4.2rem)] font-bold leading-[1.04] tracking-[-0.03em] lb-ink lb-text-balance">
              Fırsatları kaçırma,<br /><span className="text-[var(--lb-emerald)]">radarınla yakala.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[1.07rem] leading-7 lb-ink-soft">
              Burs, staj, hackathon ve yarışmaları profilinle eşleştir; en uygun ve en acil olanları tek fit / risk / öncelik puanıyla gör.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={handlePrimaryCta} className="lb-btn lb-btn-primary text-base">
                {primaryCtaLabel}<ArrowRight className="h-5 w-5" />
              </button>
              <a href="#how" className="lb-btn lb-btn-outline text-base">Nasıl çalışır</a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              {trustBadges.map((b) => (
                <span key={b.label} className="inline-flex items-center gap-1.5 text-sm font-semibold lb-ink-soft">
                  <b.icon className="h-4 w-4 text-[var(--lb-emerald)]" />{b.label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right: radar scope + floating card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative flex items-center justify-center"
          >
            <div className="relative h-[300px] w-[300px] sm:h-[340px] sm:w-[340px]">
              <div className="absolute inset-0 rounded-full border border-[rgba(11,61,63,0.14)]" />
              <div className="absolute inset-[18%] rounded-full border border-[rgba(11,61,63,0.12)]" />
              <div className="absolute inset-[36%] rounded-full border border-[rgba(11,61,63,0.10)]" />
              <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[rgba(11,61,63,0.08)]" />
              <div className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-[rgba(11,61,63,0.08)]" />

              {/* Pulse rings — signature detail */}
              <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2">
                <div className="lb-pulse-ring inset-0" />
                <div className="lb-pulse-ring lb-pulse-ring--2 inset-0" />
                <div className="lb-pulse-ring lb-pulse-ring--3 inset-0" />
              </div>
              {/* Sweeping radar line */}
              <div className="lb-radar-sweep absolute inset-0">
                <div className="absolute left-1/2 top-1/2 h-1/2 w-px origin-top" style={{ background: 'linear-gradient(180deg, var(--lb-emerald), transparent)' }} />
              </div>
              {/* Blips */}
              <span className="absolute left-[64%] top-[30%] flex h-3 w-3 rounded-full bg-[var(--lb-emerald)] shadow-[0_0_0_4px_rgba(15,169,104,0.18)]" />
              <span className="absolute left-[28%] top-[58%] flex h-2.5 w-2.5 rounded-full bg-[var(--lb-warning)] shadow-[0_0_0_4px_rgba(245,165,36,0.18)]" />
              <span className="absolute left-[72%] top-[64%] flex h-2.5 w-2.5 rounded-full bg-[var(--lb-signal)] shadow-[0_0_0_4px_rgba(184,242,62,0.22)]" />
              {/* Center node */}
              <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--lb-ink)] text-[var(--lb-bg-lime)] shadow-[0_8px_24px_rgba(11,61,63,0.28)]">
                <Radar className="h-6 w-6" />
              </div>
            </div>

            {/* Floating live opportunity card */}
            {previewMock && (
              <motion.button
                type="button"
                onClick={() => { const s = topOpportunity ?? featuredOpps[0]; if (s) requestViewOpportunity(s); }}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="lb-card absolute -bottom-4 -left-2 w-[260px] p-4 text-left sm:-left-6"
              >
                <div className="flex items-center justify-between">
                  <span className="lb-pill lb-pill-emerald">Canlı</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold lb-muted">
                    <Clock3 className="h-3.5 w-3.5" />{getDaysRemaining(previewMock.deadline)} gün
                  </span>
                </div>
                <p className="mt-2.5 line-clamp-2 text-sm font-extrabold leading-snug lb-ink">{previewMock.opportunityName}</p>
                <p className="mt-1 text-xs font-semibold lb-muted">{previewMock.organization}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1">
                    <p className="text-[0.65rem] font-bold uppercase tracking-wide lb-muted">Fit</p>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[var(--lb-surface-tint)]">
                      <div className="h-full rounded-full bg-[var(--lb-emerald)]" style={{ width: `${previewMock.fitScore}%` }} />
                    </div>
                  </div>
                  <span className="display-font text-lg font-bold lb-ink">%{previewMock.fitScore}</span>
                </div>
              </motion.button>
            )}
          </motion.div>
        </div>
      </section>


      {/* STATS BAR */}
      <section className="lb-shell -mt-6 relative z-10">
        <motion.div {...reveal} className="lb-card grid grid-cols-2 divide-y divide-[var(--lb-stroke)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { label: 'Aktif fırsat', value: heroStats[0].value, icon: Target },
            { label: 'Acil deadline', value: heroStats[1].value, icon: Clock3 },
            { label: 'Aktif öğrenci', value: '12.4K+', icon: GraduationCap },
            { label: 'Kaçırılan azaldı', value: '%63', icon: TrendingUp },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--lb-bg-lime-soft)] text-[var(--lb-emerald)]">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="display-font text-2xl font-bold leading-none lb-ink">{stat.value}</p>
                <p className="mt-1 text-xs font-semibold lb-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </section>


      {/* ÖNE ÇIKAN FIRSATLAR — öğrenciye somut, cazip seçkiler (mevcut token/renkler) */}
      <section className="lb-shell py-16 md:py-20">
        <motion.div {...reveal} className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="lb-kicker">Senin için seçtiklerimiz</span>
            <h2 className="display-font mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
              Şu an öne çıkan fırsatlar
            </h2>
            <p className="mt-3 text-base lb-ink-soft">
              Yüksek kariyer etkili ve son tarihi yaklaşan fırsatlar — bir öğrenci için gerçekten değeri olanlar burada.
            </p>
          </div>
          <button type="button" onClick={requestAllOpportunities} className="lb-btn lb-btn-outline">
            Tüm fırsatları gör <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>

        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {featuredOpps.map((o, index) => {
            const fit = calcFitScore(MOCK_PREVIEW_STUDENT, o);
            const days = getDaysRemaining(o.deadline);
            const urgency = days <= 7 ? 'lb-pill-coral' : days <= 21 ? 'lb-pill-amber' : 'lb-pill-emerald';
            return (
              <motion.button
                key={o.id}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.08 }}
                type="button"
                onClick={() => requestViewOpportunity(o)}
                className="lb-card group flex flex-col p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--lb-shadow-lg)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`lb-pill ${categoryTone(o.category)}`}>{o.category}</span>
                  <span className={`lb-pill ${urgency}`}>
                    <CalendarClock className="h-3 w-3" /> {days <= 0 ? 'bugün' : `${days} gün`}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold leading-snug lb-ink transition-colors group-hover:text-[var(--lb-emerald)] lb-text-balance">
                  {o.title}
                </h3>
                <p className="mt-1 text-sm font-semibold lb-muted">{o.organization ?? o.company}</p>
                <p className="mt-3 line-clamp-2 text-sm leading-6 lb-ink-soft">{o.summary ?? o.description}</p>

                <div className="mt-5 flex items-center gap-4 border-t border-[var(--lb-stroke)] pt-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.7rem] font-bold uppercase tracking-wide lb-muted">Sana uyum</span>
                      <span className="display-font text-sm font-bold lb-ink">%{fit}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--lb-surface-tint)]">
                      <div className="h-full rounded-full bg-[var(--lb-emerald)]" style={{ width: `${fit}%` }} />
                    </div>
                  </div>
                  <div className="shrink-0 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(15,169,104,0.08)] px-2.5 py-1 text-xs font-bold text-[var(--lb-emerald)]">
                      <TrendingUp className="h-3.5 w-3.5" /> {o.careerImpact}/10
                    </span>
                    <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wide lb-muted">Kariyer</p>
                  </div>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[var(--lb-emerald)]">
                  İncele <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>


      {/* HOW IT WORKS */}
      <section id="how" className="lb-shell py-16 md:py-24">
        <motion.div {...reveal} className="text-center">
          <span className="lb-kicker">Nasıl çalışır</span>
          <h2 className="display-font mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
            3 adımda radar zaman çizelgesi
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base lb-ink-soft">Profilini bir kez kur, gerisini radar halleder.</p>
        </motion.div>
        <div className="relative mt-10 grid gap-5 md:grid-cols-3">
          {workflowSteps.map((step, index) => (
            <motion.article key={step.title} {...reveal} transition={{ ...reveal.transition, delay: index * 0.1 }} className="lb-card relative p-6">
              <span className="absolute -top-3 left-6 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lb-emerald)] text-xs font-bold text-white shadow-[0_4px_12px_rgba(15,169,104,0.3)]">
                {index + 1}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
                <step.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold tracking-tight lb-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 lb-ink-soft">{step.body}</p>
            </motion.article>
          ))}
        </div>
      </section>


      {/* PRODUCT PREVIEW — Infinite Marquee of Opportunity Signals */}
      <section className="relative overflow-hidden bg-[var(--lb-surface-tint)] py-16 md:py-24">
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-track {
            display: flex;
            gap: 1rem;
            width: max-content;
            animation: marquee 40s linear infinite;
          }
          .marquee-track:hover {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .marquee-track { animation: none; }
          }
        `}</style>
        <motion.div {...reveal} className="lb-shell mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="lb-kicker">Ürün önizlemesi</span>
            <h2 className="display-font mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
              Net Karar Sinyali
            </h2>
            <p className="mt-3 text-base lb-ink-soft">
              Burs, staj, etkinlik ve hackathon fırsatlarını tek akışta keşfet.
            </p>
          </div>

          <div className="relative mt-10">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--lb-surface-tint)] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--lb-surface-tint)] to-transparent" />
            <div className="overflow-hidden py-6">
              <div className="marquee-track">
                {[...marqueeOpps, ...marqueeOpps].map((opportunity, idx) => {
                  const fitScore = calcFitScore(MOCK_PREVIEW_STUDENT, opportunity);
                  const remainingDays = getDaysRemaining(opportunity.deadline);
                  const offsetY = [0, -18, 10, -8, 14, -6, 8, -12, 6, -10][idx % 10];
                  const rotate = [-1.5, 1, -0.8, 1.2, -1, 0.6, -1.2, 0.9, -0.5, 1.1][idx % 10];
                  return (
                    <button
                      key={`${opportunity.id}-${idx}`}
                      type="button"
                      onClick={() => requestViewOpportunity(opportunity)}
                      className="lb-card group relative w-[260px] shrink-0 p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--lb-shadow-lg)]"
                      style={{
                        transform: `translateY(${offsetY}px) rotate(${rotate}deg)`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className={`lb-pill ${categoryTone(opportunity.category)}`}>{opportunity.category}</span>
                        <span className="inline-flex items-center gap-1 text-[0.7rem] font-bold lb-muted">
                          <Clock3 className="h-3 w-3" />{remainingDays} g
                        </span>
                      </div>
                      <h3 className="mt-4 line-clamp-2 text-sm font-extrabold leading-snug lb-ink group-hover:text-[var(--lb-emerald)] transition-colors">
                        {opportunity.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs font-semibold lb-muted">{opportunity.organization ?? opportunity.company}</p>
                      <p className="mt-3 line-clamp-2 text-xs leading-5 lb-ink-soft">{opportunity.summary ?? opportunity.description}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(15,169,104,0.08)] px-2.5 py-1 text-xs font-bold text-[var(--lb-emerald)]">
                          <Radar className="h-3 w-3" /> %{fitScore}
                        </span>
                        <span className="text-xs font-semibold lb-ink-soft transition-colors group-hover:text-[var(--lb-emerald)]">Detay</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <button type="button" onClick={requestAllOpportunities} className="lb-btn lb-btn-primary text-base">
              Daha Fazlasını Gör <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </section>


      {/* SOURCE HEALTH */}
      <section className="lb-shell py-16 md:py-24">
        <motion.div {...reveal} className="text-center">
          <span className="lb-kicker">Kaynak sağlığı</span>
          <h2 className="display-font mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
            Radar sürekli tarıyor
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base lb-ink-soft">Resmî kaynaklar, RSS ve scraper'lar dakikalar içinde güncellenir.</p>
        </motion.div>
        <motion.div {...reveal} className="mt-9 grid gap-4 sm:grid-cols-2">
          {PLATFORM_SOURCES.map((src) => (
            <div key={src.id} className="lb-card flex items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="lb-dot" style={{ background: sourceDotColor(src.status) }} />
                  <p className="truncate text-sm font-extrabold lb-ink">{src.name}</p>
                </div>
                <p className="mt-1.5 truncate text-xs font-semibold lb-muted">{src.notes}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] font-semibold lb-muted">
                  <span>{src.cadence}</span><span>{src.latencyMs}ms</span><span>+{src.recordsToday} kayıt</span>
                </div>
              </div>
              <span className={`lb-pill ${sourceStatusTone(src.status)} shrink-0`}>
                {src.status === 'healthy' ? 'Sağlıklı' : src.status === 'degraded' ? 'Yavaş' : 'Çevrimdışı'}
              </span>
            </div>
          ))}
        </motion.div>
      </section>


      {/* FAQ */}
      <section className="bg-[var(--lb-surface-tint)] py-16 md:py-24">
        <motion.div {...reveal} className="lb-shell max-w-3xl">
          <div className="text-center">
            <span className="lb-kicker">SSS</span>
            <h2 className="display-font mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
              Sık sorulan sorular
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {faqItems.slice(0, 5).map((faq, index) => (
              <div key={faq.question} className={`rounded-[var(--lb-radius-card)] border p-5 transition ${openFaqIndex === index ? 'border-[rgba(15,169,104,0.28)] bg-white shadow-[var(--lb-shadow)]' : 'border-[var(--lb-stroke)] bg-white'}`}>
                <button type="button" onClick={() => setOpenFaqIndex((prev) => (prev === index ? -1 : index))} className="flex w-full items-start justify-between gap-4 text-left">
                  <h3 className="text-base font-extrabold tracking-tight lb-ink">{faq.question}</h3>
                  <ChevronDown className={`mt-0.5 h-5 w-5 shrink-0 lb-muted transition-transform ${openFaqIndex === index ? 'rotate-180 text-[var(--lb-emerald)]' : ''}`} />
                </button>
                {openFaqIndex === index && <p className="mt-3 max-w-2xl text-sm leading-7 lb-ink-soft">{faq.answer}</p>}
              </div>
            ))}
          </div>
        </motion.div>
      </section>


      {/* CLOSING CTA */}
      <section className="lb-shell py-16 md:py-24">
        <motion.div {...reveal} className="lb-card-lime relative overflow-hidden px-6 py-10 md:flex md:items-center md:justify-between md:gap-8 md:px-10 md:py-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[rgba(184,242,62,0.35)] blur-2xl" />
          <div className="relative max-w-xl">
            <span className="lb-pill lb-pill-lime">Kapanış</span>
            <h2 className="display-font mt-3 text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-[-0.03em] lb-ink lb-text-balance">
              Fırsatları erkenden yakalamak için hemen başla.
            </h2>
          </div>
          <button type="button" onClick={handlePrimaryCta} className="lb-btn lb-btn-primary relative mt-5 text-base md:mt-0">
            {primaryCtaLabel}<ArrowRight className="h-5 w-5" />
          </button>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--lb-stroke)] bg-[var(--lb-bg)] py-10">
        <div className="lb-shell space-y-8">
          <div className="grid gap-8 text-sm md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><Radar className="h-5 w-5" /></div>
                <p className="display-font text-base font-bold lb-ink">Fırsat Kaçırma Radarı</p>
              </div>
              <p className="mt-3 max-w-xs lb-muted">Öğrenciler için fırsat takibi ve karar destek aracı. Hiçbir fırsat kaçmasın.</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.1em] lb-ink">Fırsatlar</p>
              <div className="mt-3 space-y-2">
                {CATEGORY_NAV_ORDER.map((key) => (
                  <button key={key} type="button" onClick={() => onOpenCategory(key)} className="block text-left lb-muted transition hover:text-[var(--lb-ink)]">
                    {CATEGORY_META[key].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.1em] lb-ink">Şirket</p>
              <div className="mt-3 space-y-2">
                <a href="#" className="block lb-muted transition hover:text-[var(--lb-ink)]">Hakkımızda</a>
                <a href="#" className="block lb-muted transition hover:text-[var(--lb-ink)]">İletişim</a>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.1em] lb-ink">Yasal</p>
              <div className="mt-3 space-y-2">
                <a href="#" className="block lb-muted transition hover:text-[var(--lb-ink)]">Gizlilik</a>
                <a href="#" className="block lb-muted transition hover:text-[var(--lb-ink)]">Kullanım Şartları</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4 border-t border-[var(--lb-stroke)] pt-5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <a href="#" className="lb-muted transition hover:text-[var(--lb-ink)]">Github</a>
              <a href="#" className="lb-muted transition hover:text-[var(--lb-ink)]">LinkedIn</a>
              <a href="#" className="lb-muted transition hover:text-[var(--lb-ink)]">Instagram</a>
            </div>
            <p className="lb-muted">© {new Date().getFullYear()} Fırsat Kaçırma Radarı. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>

      {/* Üye olmayan detay/tüm fırsatlar istediğinde çıkan erişim penceresi */}
      <AuthGateModal
        open={gate !== null}
        opportunityTitle={gate?.opp?.title ?? null}
        onClose={() => setGate(null)}
        onLogin={() => {
          setGate(null);
          onLogin();
        }}
      />
    </div>
  );
}

