import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Bookmark, CalendarClock, CheckCircle2, LayoutGrid, Lock, MapPin, Radar, Sparkles } from 'lucide-react';
import type { CategoryKey, Opportunity } from '../types';
import { CATEGORY_META, CATEGORY_NAV_ORDER } from '../data/categories';
import { getDaysRemaining } from '../utils/scoring';
import { useAuth } from '../lib/auth';
import {
  loadProfile,
  predictForCategory,
  type Prediction,
  type StudentAppProfile,
} from '../lib/profileStore';

interface CategoryPortalProps {
  category: CategoryKey;
  opportunities: Opportunity[];
  isSignedIn: boolean;
  savedIds: string[];
  onBack: () => void;
  onOpenCategory: (c: CategoryKey) => void;
  onOpenAllOpportunities: () => void;
  onLogin: () => void;
  onAuthed: () => void;
  onGoToDashboard: () => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onToggleSaveOpportunity: (oppId: string) => void;
}

/* Buğulu arka plan için kurum/firma isimleri — atmosfer derinliği (refero depth-via-blur).
   Kullanıcı isteği: daha çok buğulu yazı → ~42 marka (TR/global). */
const BLUR_COMPANIES = [
  'Trendyol', 'Google', 'TÜBİTAK', 'TEV', 'Akbank', 'Aselsan', 'Türkcell',
  'Vodafone', 'Microsoft', 'Amazon', 'Kodluyoruz', 'Patika.dev', 'Garanti BBVA',
  'İş Bankası', 'Cumhurbaşkanlığı İKO', 'Teknopark', 'Global AI Hub', 'DevFest',
  'Hepsiburada', 'Yandex', 'Meta', 'NVIDIA', 'OpenAI', 'Türk Telekom',
  'Sabancı Vakfı', 'Koç Holding', 'ING', 'IBM', 'Intel', 'GitHub',
  'Atlassian', 'Notion', 'Figma', 'Datathon', 'GDG', 'Women in Tech',
  'Insider', 'Getir', 'Paribu', 'EY', 'Deloitte', 'PwC',
];



function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

export default function CategoryPortal({
  category,
  opportunities,
  isSignedIn,
  savedIds,
  onBack,
  onOpenCategory,
  onOpenAllOpportunities,
  onLogin,
  onAuthed,
  onGoToDashboard,
  onViewOpportunity,
  onToggleSaveOpportunity,
}: CategoryPortalProps) {
  const meta = CATEGORY_META[category];
  const Icon = meta.icon;
  const { user, signInWithGoogle } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const opps = useMemo(
    () =>
      opportunities
        .filter(meta.oppFilter)
        .filter((o) => getDaysRemaining(o.deadline) >= 0)
        .sort((a, b) => getDaysRemaining(a.deadline) - getDaysRemaining(b.deadline)),
    [opportunities, meta],
  );

  const memberProfile = useMemo(() => (isSignedIn && user?.email ? loadProfile(user.email) : null), [isSignedIn, user?.email]);
  const memberPrediction = useMemo<Prediction | null>(() => {
    if (!memberProfile) return null;
    return predictForCategory(category, memberProfile, opportunities);
  }, [memberProfile, category, opportunities]);

  async function handleGoogleSignup() {
    // v5.0: kapı artık direkt auth yapmaz — login sayfasına yönlendir (onLogin).
    // Bu fonksiyon yalnızca backwards-compat için tutuldu; çağrılmıyor.
    void signInWithGoogle;
    void onAuthed;
    onLogin();
  }

  return (
    <div className="landing-bright min-h-[100dvh]">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-[var(--lb-stroke)] bg-[rgba(247,250,244,0.82)] backdrop-blur-xl">
        <div className="lb-shell flex min-h-[72px] items-center justify-between gap-4 py-3">
          <button type="button" onClick={onBack} className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
              <Radar className="h-5 w-5" />
              <span className="lb-dot absolute -right-0.5 -top-0.5" style={{ background: 'var(--lb-emerald)' }} />
            </div>
            <div className="leading-tight text-left">
              <p className="display-font text-[0.95rem] font-bold tracking-tight lb-ink">Fırsat Kaçırma Radarı</p>
              <p className="text-xs font-semibold lb-muted">Fırsat portalı</p>
            </div>
          </button>
          <nav className="hidden items-center gap-6 lg:flex">
            {CATEGORY_NAV_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onOpenCategory(key)}
                className={`lb-nav-link ${key === category ? 'lb-nav-link--active' : ''}`}
              >
                {CATEGORY_META[key].label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAllOpportunities}
              className="lb-btn lb-btn-outline !px-3"
              aria-label="Tüm Fırsatlar"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Tüm Fırsatlar</span>
            </button>
            {isSignedIn ? (
              <button type="button" onClick={onGoToDashboard} className="lb-btn lb-btn-primary !px-4">
                Dashboard <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={onLogin} className="lb-btn lb-btn-primary !px-4">
                Giriş Yap <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO — kategori */}
      <section className="lb-cat-hero">
        <div className="lb-shell relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className={`lb-pill ${meta.pillClass}`}>
              <span className="lb-dot" style={{ background: 'var(--lb-emerald)' }} />
              {opps.length} fırsat taranıyor
            </span>
            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--lb-surface)] text-[var(--lb-ink)]">
                <Icon className="h-6 w-6" />
              </div>
              <h1 className="display-font text-[clamp(2rem,4.4vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.03em] lb-ink lb-text-balance">
                {meta.label}
              </h1>
            </div>
            <p className="display-font mt-3 text-lg font-semibold text-[var(--lb-emerald)]">{meta.tagline}</p>
            <p className="mt-3 max-w-xl text-[1.02rem] leading-7 lb-ink-soft">{meta.description}</p>
            <div className="mt-6 flex flex-wrap gap-6">
              {meta.highlights.map((h) => (
                <div key={h.label}>
                  <p className="display-font text-xl font-bold lb-ink">{h.value}</p>
                  <p className="text-xs font-semibold uppercase tracking-wide lb-muted">{h.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="relative flex items-center justify-center"
          >
            <div className="relative h-[260px] w-[260px]">
              <div className="absolute inset-0 rounded-full border border-[rgba(11,61,63,0.14)]" />
              <div className="absolute inset-[20%] rounded-full border border-[rgba(11,61,63,0.12)]" />
              <div className="absolute inset-[40%] rounded-full border border-[rgba(11,61,63,0.10)]" />
              <div className="lb-radar-sweep absolute inset-0">
                <div className="absolute left-1/2 top-1/2 h-1/2 w-px origin-top" style={{ background: 'linear-gradient(180deg, var(--lb-emerald), transparent)' }} />
              </div>
              <span className="absolute left-[62%] top-[28%] flex h-3 w-3 rounded-full bg-[var(--lb-emerald)] shadow-[0_0_0_4px_rgba(15,169,104,0.18)]" />
              <span className="absolute left-[30%] top-[60%] flex h-2.5 w-2.5 rounded-full bg-[var(--lb-warning)] shadow-[0_0_0_4px_rgba(245,165,36,0.18)]" />
              <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--lb-surface)] text-[var(--lb-ink)] shadow-[0_8px_24px_rgba(11,61,63,0.18)]">
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      {/* Sola akan marka marquee — üye olsun olmasın herkese görünür (okunur, blur yok).
          Üye olmayana "bu markalar seni bekliyor" teaser'ı, üyeye "artık açık" sinyali. */}
      <section className="lb-marquee-strip" aria-label="Radar'daki kurumlar">
        <div className="lb-marquee-left">
          <div className="lb-marquee-track">
            {[...BLUR_COMPANIES, ...BLUR_COMPANIES].map((c, i) => (
              <span key={i} className="lb-marquee-item">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── ÜYE OLMAYAN: "Kayıt ol" ekranı (rehber gizli) ── */}
      {!isSignedIn && (
        <section className="relative overflow-hidden">
          <div className="lb-blur-marquee" aria-hidden="true">
            {BLUR_COMPANIES.map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="lb-blur-name"
                style={{
                  top: `${(i * 29 + 7) % 93}%`,
                  left: `${(i * 47 + 13) % 88}%`,
                  fontSize: `${1 + (i % 4) * 0.55}rem`,
                  animationDelay: `${(i % 7) * 0.5}s`,
                }}
              >
                {c}
              </span>
            ))}
          </div>

          <div className="lb-shell relative z-10 py-14">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lb-signup-card mx-auto max-w-2xl"
            >
              <div className="flex flex-col items-center text-center">
                <div className="relative flex h-16 w-16 items-center justify-center">
                  <span className="lb-pulse-ring inset-0" />
                  <span className="lb-pulse-ring lb-pulse-ring--2 inset-0" />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><Lock className="h-7 w-7" /></span>
                </div>
                <span className="lb-pill lb-pill-neutral mt-5">Erişim kapalı</span>
                <h2 className="display-font mt-3 text-2xl font-bold lb-ink lb-text-balance">{meta.label} portalını aç</h2>
                <p className="mt-3 max-w-md text-sm leading-6 lb-ink-soft">
                  Rehber, ipuçları ve {opps.length} açık fırsatı görmek için <strong className="lb-ink">üye ol</strong>. Üyelik Google hesabınla açılır — bu bir başvuru değil, erişim kapısı. İstersen bir fırsada "Başvur" deyip asıl sayfasına gidersin.
                </p>
                <button type="button" onClick={onLogin} className="lb-google-btn mt-6">
                  <GoogleGlyph /> Google ile üye ol
                </button>
                <p className="mt-3 text-xs lb-muted">Üye değil misin? Google ile giriş yap, portalın açılsın. Üye olduğunda tüm portallar ve dashboard açılır.</p>
              </div>

            </motion.div>
          </div>
        </section>
      )}
      {/* ── ÜYE: erişim açık — rehber + fırsatlar + tahmin ── */}
      {isSignedIn && (
        <>

          <section className="lb-shell -mt-6 relative z-10 py-6">
            {memberPrediction ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="lb-card-lime relative overflow-hidden px-6 py-6"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--lb-emerald)]" />
                  <span className="lb-pill lb-pill-lime">Senin tahminin</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div>
                    <p className="display-font text-3xl font-bold lb-ink">{memberPrediction.eligibilityPct}%</p>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Uygunluk</p>
                  </div>
                  <div>
                    <p className="display-font text-3xl font-bold lb-ink">{memberPrediction.matchingCount}</p>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Eşleşen</p>
                  </div>
                  <div>
                    <p className="display-font text-3xl font-bold lb-ink">{memberPrediction.level}</p>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Seviye</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 lb-ink-soft">{memberPrediction.blurb}</p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="lb-card-lime relative overflow-hidden px-6 py-6 md:flex md:items-center md:justify-between md:gap-6"
              >
                <div className="relative flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 text-[var(--lb-emerald)]" />
                  <div>
                    <span className="lb-pill lb-pill-lime">Erişim açık</span>
                    <p className="display-font mt-2 text-lg font-bold lb-ink">{meta.label} portalına hoş geldin</p>
                    <p className="mt-1 text-sm lb-ink-soft">Aşağıda rehber ve açık fırsatları görebilirsin. Daha kesin tahmin için profilini tamamla.</p>
                  </div>
                </div>
                <button type="button" onClick={onGoToDashboard} className="lb-btn lb-btn-primary relative mt-4 md:mt-0">
                  Profilimi tamamla <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </section>

          <section className="lb-shell py-10">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--lb-emerald)]" />
              <h2 className="display-font text-xl font-bold lb-ink">Rehber</h2>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {meta.guides.map((g, i) => (
                <motion.div
                  key={g.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.06 }}
                  className="lb-card p-5"
                >
                  <span className="display-font mono-font text-sm font-bold text-[var(--lb-emerald)]">0{i + 1}</span>
                  <h3 className="display-font mt-2 text-base font-bold lb-ink lb-text-balance">{g.title}</h3>
                  <p className="mt-2 text-sm leading-6 lb-ink-soft">{g.body}</p>
                </motion.div>
              ))}
            </div>
          </section>
          <section className="lb-shell pb-14">
            <div className="flex items-center justify-between">
              <h2 className="display-font text-xl font-bold lb-ink">Açık fırsatlar</h2>
              <span className="lb-pill lb-pill-neutral">{opps.length} kayıt</span>
            </div>
            {opps.length === 0 ? (
              <div className="lb-card mt-5 p-8 text-center">
                <p className="text-sm font-semibold lb-ink">Şu an bu kategoride açık fırsat yok.</p>
                <p className="mt-1 text-sm lb-muted">Radar yeni fırsatları taradıkça burada görünecek.</p>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {opps.map((o) => {
                  const days = getDaysRemaining(o.deadline);
                  const urgency = days <= 7 ? 'lb-pill-coral' : days <= 21 ? 'lb-pill-amber' : 'lb-pill-emerald';
                  return (
                    <article key={o.id} className="lb-card group p-5 transition hover:border-[var(--lb-stroke-strong)]">
                      <button type="button" onClick={() => onViewOpportunity(o)} className="block w-full text-left">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold leading-snug lb-ink lb-text-balance">{o.title}</p>
                            <p className="mt-0.5 text-xs font-semibold lb-muted">{o.company}</p>
                          </div>
                          <span className={`lb-pill ${urgency} shrink-0`}>
                            <CalendarClock className="h-3 w-3" /> {days} gün
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold lb-muted">
                          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{o.location}</span>
                          <span>Zorluk: {o.difficulty}</span>
                          <span>Kariyer: {o.careerImpact}/10</span>
                        </div>
                      </button>
                      <div className="mt-3 flex items-center gap-2">
                        <button type="button" onClick={() => onViewOpportunity(o)} className="lb-btn lb-btn-primary flex-1 !py-2 text-sm">Başvur <ArrowRight className="h-4 w-4" /></button>
                        <button type="button" onClick={() => onToggleSaveOpportunity(o.id)} className="lb-btn lb-btn-outline !px-3 !py-2" aria-label={savedIds.includes(o.id) ? 'Kayıttan kaldır' : 'Kaydet'}><Bookmark className={`h-4 w-4 ${savedIds.includes(o.id) ? 'fill-current' : ''}`} /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            <div className="mt-8 flex justify-center">
              <button type="button" onClick={onOpenAllOpportunities} className="lb-btn lb-btn-outline">
                Tüm Fırsatları Gör <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </>
      )}

      {/* FOOTER */}
      <footer className="border-t border-[var(--lb-stroke)] bg-[var(--lb-bg)] py-8">
        <div className="lb-shell flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><Radar className="h-4 w-4" /></div>
            <p className="display-font text-sm font-bold lb-ink">Fırsat Kaçırma Radarı</p>
          </div>
          <p className="text-xs lb-muted">© {new Date().getFullYear()} Fırsat Kaçırma Radarı. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
