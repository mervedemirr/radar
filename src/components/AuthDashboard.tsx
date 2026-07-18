import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Home,
  LogOut,
  MapPin,
  Menu,
  Radar,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { ApplicationTracking, CategoryKey, Opportunity } from '../types';
import { CATEGORY_META, CATEGORY_NAV_ORDER, INTEREST_BLURBS } from '../data/categories';
import { useAuth } from '../lib/auth';
import { loadProfile, type StudentAppProfile } from '../lib/profileStore';
import { getDaysRemaining, calcFitScore } from '../utils/scoring';
import SuitabilityAgent from './SuitabilityAgent';

interface AuthDashboardProps {
  opportunities: Opportunity[];
  applications: ApplicationTracking[];
  visitedIds: string[];
  onOpenCategory: (c: CategoryKey) => void;
  onToggleSaveOpportunity: (oppId: string) => void;
  onUpdateAppStatus: (oppId: string, status: 'applied' | 'preparing' | 'saved') => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  /** Dashboard menüsünden landing (ana sayfa) sayfasına dönüş. */
  onGoHome: () => void;
  /** Dashboard menüsünden "Tüm Fırsatlar" akış sayfasına geçiş. */
  onOpenAllOpportunities: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  /** Dashboard açılırken odaklanacak sekme (ör. "Tüm Fırsatlar" → Profili Düzenle). */
  initialTab?: DashTab;
}

export type DashTab = 'basvurularim' | 'hatirlaticilar' | 'istatistikler' | 'profil';

interface TabMeta {
  key: DashTab;
  label: string;
  icon: LucideIcon;
}

const TABS: TabMeta[] = [
  { key: 'basvurularim', label: 'Aktivitelerim', icon: ClipboardList },
  { key: 'hatirlaticilar', label: 'Hatırlatıcılar', icon: BellRing },
  { key: 'istatistikler', label: 'İstatistikler', icon: BarChart3 },
  { key: 'profil', label: 'Profil', icon: Settings },
];

const APP_STATUS: Record<ApplicationTracking['status'], { label: string; cls: string; icon: LucideIcon }> = {
  saved: { label: 'Kaydedildi', cls: 'lb-dash-status--saved', icon: Bookmark },
  preparing: { label: 'Hazırlanıyor', cls: 'lb-dash-status--preparing', icon: FileCheck2 },
  applied: { label: 'Başvuruldu', cls: 'lb-dash-status--applied', icon: CheckCircle2 },
};

const INTEREST_LABELS: Record<string, string> = {
  burs: 'Burs', staj: 'Staj', hackathon: 'Hackathon', yarışma: 'Yarışma', sertifika: 'Sertifika', akademik: 'Akademik',
};

const urgencyPill = (days: number): string =>
  days <= 7 ? 'lb-pill-coral' : days <= 21 ? 'lb-pill-amber' : 'lb-pill-emerald';

const STORY_GRADIENT = 'linear-gradient(135deg, #b8f23e, #0fa968)';

export default function AuthDashboard({
  opportunities,
  applications,
  visitedIds,
  onOpenCategory,
  onToggleSaveOpportunity,
  onUpdateAppStatus,
  onViewOpportunity,
  onLogout,
  onOpenProfile,
  onGoHome,
  onOpenAllOpportunities,
  isAdmin = false,
  onOpenAdmin,
  initialTab = 'basvurularim',
}: AuthDashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DashTab>(initialTab);

  // Dashboard zaten açıkken hedef sekme değişirse (ör. tekrar "Profili Düzenle") senkronla.
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [oppFilter, setOppFilter] = useState<CategoryKey | 'all'>('all');
  const [oppSearch, setOppSearch] = useState('');

  const email = user?.email ?? null;
  const greetingName = user?.fullName?.split(' ')[0] ?? 'Öğrenci';
  const initials = greetingName.charAt(0).toLocaleUpperCase('tr');

  const memberProfile = useMemo<StudentAppProfile | null>(() => (email ? loadProfile(email) : null), [email]);

  const openOpps = useMemo(
    () => opportunities.filter((o) => getDaysRemaining(o.deadline) >= 0),
    [opportunities],
  );
  const trackedOpps = useMemo(
    () =>
      applications
        .map((a) => {
          const opp = opportunities.find((o) => o.id === a.opportunityId);
          return opp ? { app: a, opp } : null;
        })
        .filter((x): x is { app: ApplicationTracking; opp: Opportunity } => x !== null)
        .sort((a, b) => getDaysRemaining(a.opp.deadline) - getDaysRemaining(b.opp.deadline)),
    [applications, opportunities],
  );

  const activityItems = useMemo(() => {
    const map = new Map<string, { opp: Opportunity; saved: boolean; savedAt?: string; visitedAt?: string }>();
    const today = new Date().toISOString().split('T')[0];
    visitedIds.forEach((id, idx) => {
      const opp = opportunities.find((o) => o.id === id);
      if (opp && !map.has(id)) {
        const date = new Date();
        date.setDate(date.getDate() - idx);
        map.set(id, { opp, saved: false, visitedAt: date.toISOString().split('T')[0] });
      }
    });
    applications.filter((a) => a.status === 'saved').forEach((app) => {
      const opp = opportunities.find((o) => o.id === app.opportunityId);
      if (!opp) return;
      const existing = map.get(app.opportunityId);
      if (existing) {
        existing.saved = true;
        existing.savedAt = app.savedAt ?? today;
      } else {
        map.set(app.opportunityId, { opp, saved: true, savedAt: app.savedAt ?? today });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const aDate = a.savedAt || a.visitedAt || today;
      const bDate = b.savedAt || b.visitedAt || today;
      return bDate.localeCompare(aDate);
    });
  }, [applications, opportunities, visitedIds]);
  const filteredOpps = useMemo(() => {
    const byCat = oppFilter === 'all' ? openOpps : openOpps.filter((o) => CATEGORY_META[oppFilter].oppFilter(o));
    const q = oppSearch.trim().toLocaleLowerCase('tr');
    if (!q) return byCat;
    return byCat.filter(
      (o) =>
        o.title.toLocaleLowerCase('tr').includes(q) ||
        o.company.toLocaleLowerCase('tr').includes(q) ||
        o.description.toLocaleLowerCase('tr').includes(q) ||
        o.requiredSkills.some((s) => s.toLocaleLowerCase('tr').includes(q)),
    );
  }, [oppFilter, openOpps, oppSearch]);

  const activeOppCount = openOpps.length;
  const statusCounts = useMemo(() => ({
    saved: trackedOpps.filter((t) => t.app.status === 'saved').length,
    preparing: trackedOpps.filter((t) => t.app.status === 'preparing').length,
    applied: trackedOpps.filter((t) => t.app.status === 'applied').length,
  }), [trackedOpps]);
  const urgentDeadlines = useMemo(() => trackedOpps.filter((t) => getDaysRemaining(t.opp.deadline) <= 14), [trackedOpps]);
  const profileCompleteness = useMemo(() => {
    if (!memberProfile) return 0;
    let filled = 0;
    const total = 7;
    if (memberProfile.fullName) filled++;
    if (memberProfile.university) filled++;
    if (memberProfile.department) filled++;
    if (memberProfile.gpa > 0) filled++;
    if (memberProfile.interests.length > 0) filled++;
    if (memberProfile.documents.cv) filled++;
    if (memberProfile.bio) filled++;
    return Math.round((filled / total) * 100);
  }, [memberProfile]);

  const tabSubtitle: Record<DashTab, string> = {
    basvurularim: 'Ziyaret ettiğin ve kaydettiğin fırsatlar',
    hatirlaticilar: 'Yaklaşan deadline\'lar ve acil hatırlatmalar',
    istatistikler: 'Başvuru ve uygunluk istatistiklerin',
    profil: "Profilin, CV durumun ve uygunluk agent'ı",
  };

  function handleNav(key: DashTab) {
    setActiveTab(key);
    setSidebarOpen(false);
  }

  return (
    <div className="landing-bright min-h-[100dvh]">
      <div className="lb-dash">
        {/* SIDEBAR */}
        <aside className={`lb-dash-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
          <div className="lb-dash-brand">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
              <Radar className="h-5 w-5" />
              <span className="lb-dot absolute -right-0.5 -top-0.5" style={{ background: 'var(--lb-emerald)' }} />
            </div>
            <div className="leading-tight">
              <p className="lb-dash-brand-name">Fırsat Kaçırma Radarı</p>
              <p className="lb-dash-brand-sub">Öğrenci radarı</p>
            </div>
          </div>

          <nav className="lb-dash-nav" aria-label="Dashboard navigasyon">
            <span className="lb-dash-nav-label">Menü</span>
            {TABS.map((t) => {
              const Icon = t.icon;
              const badge = t.key === 'basvurularim' ? activityItems.length : 0;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleNav(t.key)}
                  className={`lb-dash-nav-item ${activeTab === t.key ? 'is-active' : ''}`}
                  aria-current={activeTab === t.key ? 'page' : undefined}
                >
                  <Icon className="h-[1.05rem] w-[1.05rem]" />
                  <span>{t.label}</span>
                  {badge > 0 && <span className="lb-dash-nav-badge">{badge}</span>}
                </button>
              );
            })}
            {/* Dashboard → Ana Sayfa (landing) dönüşü. */}
            <button type="button" onClick={onGoHome} className="lb-dash-nav-item">
              <Home className="h-[1.05rem] w-[1.05rem]" />
              <span>Ana Sayfa</span>
            </button>
            {/* Dashboard → "Tüm Fırsatlar" akışına geçiş (sekme değil, ayrı sayfa). */}
            <button type="button" onClick={onOpenAllOpportunities} className="lb-dash-nav-item">
              <Radar className="h-[1.05rem] w-[1.05rem]" />
              <span>Tüm Fırsatlar</span>
              <ArrowRight className="ml-auto h-3.5 w-3.5 opacity-60" />
            </button>
            {isAdmin && onOpenAdmin && (
              <button type="button" onClick={onOpenAdmin} className="lb-dash-nav-item">
                <ShieldCheck className="h-[1.05rem] w-[1.05rem]" />
                <span>Yönetim Paneli</span>
              </button>
            )}
          </nav>

          <div className="lb-dash-foot">
            <div className="lb-dash-usercard">
              <div className="lb-dash-avatar">{initials}</div>
              <div className="min-w-0">
                <p className="lb-dash-username">{user?.fullName ?? 'Kullanıcı'}</p>
                <p className="lb-dash-usermail">{user?.email ?? '—'}</p>
              </div>
            </div>
            <button type="button" onClick={() => setConfirmLogout(true)} className="lb-dash-logout">
              <LogOut className="h-4 w-4" /> Çıkış Yap
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div className="lb-dash-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
        )}

        {/* MAIN */}
        <div className="lb-dash-main">
          <div className="lb-dash-topbar">
            <button type="button" className="lb-dash-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Menüyü aç">
              <Menu className="h-5 w-5" />
            </button>
            <div className="leading-tight">
              <p className="lb-dash-title">{TABS.find((t) => t.key === activeTab)?.label}</p>
              <p className="lb-dash-subtitle">{tabSubtitle[activeTab]}</p>
            </div>
            <div className="lb-dash-quickstats">
              <span className="lb-pill lb-pill-emerald">
                <span className="lb-dot" style={{ background: 'var(--lb-emerald)' }} /> {activeOppCount} açık
              </span>
              <span className="lb-pill lb-pill-lime">{trackedOpps.length} takipte</span>
            </div>
          </div>

          <div className="lb-dash-content">
            <AnimatePresence mode="wait">
              {activeTab === 'basvurularim' && (
                <motion.div key="basvurularim" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex flex-col gap-6">
                  {/* Genel Bakış — kişi kartı */}
                  <section>
                    <div className="lb-dash-section-head">
                      <h2 className="lb-dash-section-title">Genel bakış</h2>
                      <span className="lb-pill lb-pill-lime"><GraduationCap className="h-3 w-3" /> Profil özeti</span>
                    </div>
                    {memberProfile ? (
                      <div className="lb-card mt-3 p-5">
                        <div className="flex items-center gap-3">
                          <div className="lb-dash-avatar" style={{ width: '3.25rem', height: '3.25rem', fontSize: '1.05rem' }}>{initials}</div>
                          <div className="min-w-0">
                            <p className="display-font text-base font-bold lb-ink">{memberProfile.fullName || user?.fullName || 'Öğrenci'}</p>
                            <p className="text-xs lb-muted">{user?.email ?? '—'}</p>
                          </div>
                          <button type="button" onClick={onOpenProfile} className="lb-btn lb-btn-outline ml-auto !py-2 text-sm">Düzenle</button>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-[14px] bg-[var(--lb-surface-tint)] p-3"><p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Üniversite</p><p className="mt-0.5 text-sm font-bold lb-ink">{memberProfile.university || '—'}</p></div>
                          <div className="rounded-[14px] bg-[var(--lb-surface-tint)] p-3"><p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Bölüm</p><p className="mt-0.5 text-sm font-bold lb-ink">{memberProfile.department || '—'}</p></div>
                          <div className="rounded-[14px] bg-[var(--lb-surface-tint)] p-3"><p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">GNO</p><p className="mt-0.5 text-sm font-bold lb-ink">{memberProfile.gpa ? memberProfile.gpa.toFixed(2) : '—'} · {memberProfile.year}. sınıf</p></div>
                          <div className="rounded-[14px] bg-[var(--lb-surface-tint)] p-3"><p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Hakkında</p><p className="mt-0.5 text-sm font-bold lb-ink line-clamp-2">{memberProfile.bio || memberProfile.careerGoal || '—'}</p></div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">İlgi:</span>
                          {memberProfile.interests.length ? memberProfile.interests.map((it) => <span key={it} className="lb-pill lb-pill-emerald">{INTEREST_LABELS[it] ?? it}</span>) : <span className="text-xs lb-muted">seçilmedi</span>}
                          <span className={`lb-pill ml-auto ${memberProfile.documents.cv ? 'lb-pill-emerald' : 'lb-pill-coral'}`}>{memberProfile.documents.cv ? 'CV yüklü' : 'CV yok'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="lb-dash-empty mt-3">
                        <p className="lb-dash-empty-title">Profilini henüz tamamlamadın.</p>
                        <p className="lb-dash-empty-sub">Üniversite, bölüm, GNO ve CV'ni ekleyince uygunluk agent'ı senin için çalışır.</p>
                        <button type="button" onClick={onOpenProfile} className="lb-btn lb-btn-primary mt-4 !py-2">Profili tamamla <ArrowRight className="h-4 w-4" /></button>
                      </div>
                    )}
                  </section>
                  {/* Aktivitelerim — ziyaret edilen ve kaydedilen fırsatlar */}
                  <section>
                    <div className="lb-dash-section-head">
                      <h2 className="lb-dash-section-title">Aktivitelerim</h2>
                      <span className="text-xs font-semibold lb-muted">{activityItems.length} fırsat</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-[12px] bg-[var(--lb-surface-tint)] p-3 text-center">
                        <p className="display-font text-xl font-bold lb-ink">{visitedIds.length}</p>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide lb-muted">Ziyaret Edilen</p>
                      </div>
                      <div className="rounded-[12px] bg-[var(--lb-surface-tint)] p-3 text-center">
                        <p className="display-font text-xl font-bold text-[var(--lb-emerald)]">{statusCounts.saved}</p>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide lb-muted">Kaydedilen</p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-3">
                      {activityItems.length === 0 ? (
                        <div className="lb-dash-empty">
                          <p className="lb-dash-empty-title">Henüz aktiviten yok.</p>
                          <p className="lb-dash-empty-sub">Fırsatları keşfet, detaylarına göz at ve ilgini çekenleri kaydet.</p>
                        </div>
                      ) : (
                        activityItems.map(({ opp, saved, visitedAt, savedAt }) => {
                          const days = getDaysRemaining(opp.deadline);
                          const fitScore = calcFitScore(memberProfile ?? undefined, opp);
                          return (
                            <div key={opp.id} className="lb-card group p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--lb-shadow-lg)]">
                              <div className="flex items-start justify-between gap-3">
                                <button type="button" onClick={() => onViewOpportunity(opp)} className="min-w-0 flex-1 text-left">
                                  <p className="lb-dash-row-title group-hover:text-[var(--lb-emerald)] transition-colors">{opp.title}</p>
                                  <p className="lb-dash-row-sub">
                                    <span>{opp.company}</span>
                                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{opp.location}</span>
                                  </p>
                                </button>
                                <span className={`lb-pill ${urgencyPill(days)} !py-0.5`}>{days < 0 ? 'doldu' : `${days}g`}</span>
                              </div>
                              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] px-2 py-0.5 font-semibold lb-ink">{INTEREST_LABELS[opp.category] ?? opp.category}</span>
                                {saved && <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(15,169,104,0.08)] px-2 py-0.5 font-semibold text-[var(--lb-emerald)]"><Bookmark className="h-3 w-3" /> Kaydedildi</span>}
                                <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(15,169,104,0.08)] px-2 py-0.5 font-semibold text-[var(--lb-emerald)]"><Radar className="h-3 w-3" /> Uyum %{fitScore}</span>
                              </div>
                              <p className="mt-2 text-[0.7rem] font-semibold lb-muted">
                                {savedAt ? `Kaydedilme: ${savedAt}` : visitedAt ? `Son ziyaret: ${visitedAt}` : 'Yakın zamanda görüntülendi'}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>
                </motion.div>
              )}
              {activeTab === 'hatirlaticilar' && (
                <motion.div key="hatirlaticilar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex flex-col gap-5">
                  <div className="lb-card-lime relative overflow-hidden px-5 py-5">
                    <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[rgba(245,165,36,0.3)] blur-2xl" />
                    <div className="relative flex items-center gap-2"><BellRing className="h-5 w-5 text-[var(--lb-warning)]" /><span className="lb-pill lb-pill-amber">{urgentDeadlines.length} acil</span></div>
                    <h2 className="display-font relative mt-2 text-xl font-bold lb-ink">Yaklaşan deadline'lar</h2>
                    <p className="relative mt-1 text-sm lb-ink-soft">14 gün içinde son başvuru tarihi olan fırsatların. Kaçırma!</p>
                  </div>
                  {trackedOpps.length === 0 ? (
                    <div className="lb-dash-empty"><p className="lb-dash-empty-title">Takip ettiğin fırsat yok.</p><p className="lb-dash-empty-sub">Fırsatlar sekmesinden ilginç olanları kaydet, deadline'lar burada görünsün.</p></div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {trackedOpps.map(({ app, opp }) => {
                        const days = getDaysRemaining(opp.deadline);
                        const urgent = days <= 7;
                        const warn = days > 7 && days <= 14;
                        return (
                          <div key={opp.id} className={`lb-card flex items-center gap-4 p-4 ${urgent ? 'border-[var(--lb-warning)]' : ''}`}>
                            <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[14px] ${urgent ? 'bg-[rgba(239,83,80,0.1)]' : warn ? 'bg-[rgba(245,165,36,0.12)]' : 'bg-[var(--lb-surface-tint)]'}`}>
                              <span className={`display-font text-lg font-bold ${urgent ? 'text-[var(--lb-danger)]' : warn ? 'text-[var(--lb-warning)]' : 'lb-ink'}`}>{days < 0 ? '!' : days}</span>
                              <span className="text-[0.6rem] font-semibold lb-muted">{days < 0 ? 'doldu' : 'gün'}</span>
                            </div>
                            <button type="button" onClick={() => onViewOpportunity(opp)} className="min-w-0 flex-1 text-left">
                              <p className="truncate text-sm font-bold lb-ink">{opp.title}</p>
                              <p className="text-xs lb-muted">{opp.company} · {opp.deadline}</p>
                            </button>
                            <span className={`lb-pill ${urgencyPill(days)}`}>{urgent ? 'Acil' : warn ? 'Yaklaşıyor' : 'Zaman var'}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
              {activeTab === 'istatistikler' && (
                <motion.div key="istatistikler" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex flex-col gap-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="lb-card p-5"><div className="flex items-center gap-2"><Bookmark className="h-4 w-4 text-[var(--lb-emerald)]" /><p className="text-xs font-semibold uppercase tracking-wide lb-muted">Kaydedilen</p></div><p className="display-font mt-2 text-3xl font-bold lb-ink">{statusCounts.saved}</p></div>
                    <div className="lb-card p-5"><div className="flex items-center gap-2"><FileCheck2 className="h-4 w-4 text-[var(--lb-warning)]" /><p className="text-xs font-semibold uppercase tracking-wide lb-muted">Hazırlanıyor</p></div><p className="display-font mt-2 text-3xl font-bold lb-ink">{statusCounts.preparing}</p></div>
                    <div className="lb-card p-5"><div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--lb-emerald)]" /><p className="text-xs font-semibold uppercase tracking-wide lb-muted">Başvuruldu</p></div><p className="display-font mt-2 text-3xl font-bold lb-ink">{statusCounts.applied}</p></div>
                  </div>
                  <div className="lb-card p-5">
                    <h2 className="display-font text-base font-bold lb-ink">Profil tamamlama</h2>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--lb-emerald) ${profileCompleteness}%, var(--lb-stroke) 0)` }}>
                        <span className="absolute inset-[5px] rounded-full bg-[var(--lb-surface)]" />
                        <span className="relative display-font text-sm font-bold lb-ink">{profileCompleteness}%</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm lb-ink-soft">{profileCompleteness >= 80 ? 'Profilin güçlü — uygunluk agent\'ın en iyi sonuçları verir.' : profileCompleteness >= 50 ? 'İyi gidiyorsun — CV ve bio ekleyerek tamamla.' : 'Profilini tamamla, uygunluk yüzden artsın.'}</p>
                        <button type="button" onClick={onOpenProfile} className="lb-btn lb-btn-outline mt-3 !py-2 text-sm">Profili düzenle <ArrowRight className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                  <div className="lb-card p-5">
                    <h2 className="display-font text-base font-bold lb-ink">Takip edilen fırsatlar</h2>
                    <p className="mt-1 text-xs lb-muted">Toplam {trackedOpps.length} fırsat · {urgentDeadlines.length} acil deadline</p>
                    {trackedOpps.length === 0 ? (
                      <p className="mt-3 text-sm lb-muted">Henüz takip edilen fırsat yok.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {trackedOpps.slice(0, 5).map(({ opp, app }) => {
                          const days = getDaysRemaining(opp.deadline);
                          const sm = APP_STATUS[app.status];
                          return (
                            <button key={opp.id} type="button" onClick={() => onViewOpportunity(opp)} className="flex w-full items-center gap-3 rounded-[12px] bg-[var(--lb-surface-tint)] p-3 text-left transition hover:border-[var(--lb-stroke-strong)]">
                              <span className="min-w-0 flex-1 truncate text-sm font-semibold lb-ink">{opp.title}</span>
                              <span className={`lb-pill ${urgencyPill(days)} !py-0.5`}>{days < 0 ? 'doldu' : `${days}g`}</span>
                              <span className={`lb-dash-status ${sm.cls}`}>{sm.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              {activeTab === 'profil' && (
                <motion.div key="profil" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex flex-col gap-5">
                  <div className="lb-card p-6">
                    <div className="flex items-center gap-3">
                      <div className="lb-dash-avatar" style={{ width: '3.5rem', height: '3.5rem', fontSize: '1.1rem' }}>{initials}</div>
                      <div className="min-w-0">
                        <p className="display-font text-lg font-bold lb-ink">{user?.fullName ?? 'Kullanıcı'}</p>
                        <p className="text-sm lb-muted">{user?.email ?? '—'}</p>
                      </div>
                      <span className={`lb-pill ml-auto ${memberProfile?.documents.cv ? 'lb-pill-emerald' : 'lb-pill-coral'}`}>
                        {memberProfile?.documents.cv ? 'CV yüklü' : 'CV yok'}
                      </span>
                    </div>
                  </div>
                  {memberProfile?.bio && (
                    <div className="lb-card-tint rounded-[20px] p-5">
                      <h2 className="display-font text-sm font-bold lb-ink">Hakkında</h2>
                      <p className="mt-2 text-sm leading-6 lb-ink-soft">{memberProfile.bio}</p>
                    </div>
                  )}


                  {memberProfile && memberProfile.interests.length > 0 && (
                    <div className="lb-card p-5">
                      <h2 className="display-font text-base font-bold lb-ink">İlgi alanların</h2>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {memberProfile.interests.map((it) => (
                          <div key={it} className="rounded-[14px] bg-[var(--lb-surface-tint)] p-3.5">
                            <p className="text-sm font-bold lb-ink">{INTEREST_LABELS[it] ?? it}</p>
                            <p className="mt-0.5 text-xs leading-5 lb-ink-soft">{INTEREST_BLURBS[it] ?? ''}</p>
                  {memberProfile && (memberProfile.skills.length > 0 || memberProfile.documents) && (
                    <div className="lb-card p-5">
                      <h2 className="display-font text-base font-bold lb-ink">Becerilerim & belgelerim</h2>
                      {memberProfile.skills.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Beceriler</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">{memberProfile.skills.map((s) => <span key={s} className="lb-pill lb-pill-emerald">{s}</span>)}</div>
                        </div>
                      )}
                      <div className="mt-3">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-wide lb-muted">Belgeler</p>
                        <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {[['cv','CV'],['transcript','Transkript'],['portfolio','Portfolyo'],['linkedin','LinkedIn'],['github','GitHub']].map(([k,label]) => {
                            const has = memberProfile.documents[k as keyof typeof memberProfile.documents];
                            return (
                              <div key={k} className={`flex items-center gap-2 rounded-[12px] p-2.5 ${has ? 'bg-[rgba(15,169,104,0.08)]' : 'bg-[var(--lb-surface-tint)]'}`}>
                                <span className={`flex h-5 w-5 items-center justify-center rounded-full ${has ? 'bg-[rgba(15,169,104,0.14)] text-[var(--lb-emerald)]' : 'text-[var(--lb-muted)]'}`}><CheckCircle2 className="h-3 w-3" /></span>
                                <span className={`text-xs font-semibold ${has ? 'lb-ink' : 'lb-muted'}`}>{label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <SuitabilityAgent profile={memberProfile} opportunities={opportunities} onCompleteProfile={onOpenProfile} />

                  <button type="button" onClick={onOpenProfile} className="lb-btn lb-btn-primary self-start !py-2.5">
                    Profil ayarlarını aç (CV, bölüm, beceri) <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {/* LOGOUT CONFIRM */}
      <AnimatePresence>
        {confirmLogout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(11,61,63,0.32)] p-4 backdrop-blur-sm"
            onClick={() => setConfirmLogout(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              className="lb-card w-full max-w-sm p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <LogOut className="h-5 w-5 text-[var(--lb-danger)]" />
                  <h3 className="display-font text-lg font-bold lb-ink">Çıkış yap</h3>
                </div>
                <button type="button" onClick={() => setConfirmLogout(false)} aria-label="Kapat" className="lb-muted hover:text-[var(--lb-ink)]"><X className="h-5 w-5" /></button>
              </div>
              <p className="mt-3 text-sm lb-ink-soft">Oturumu kapatmak istediğine emin misin? Kayıtlı fırsatların korunur, tekrar giriş yapabilirsin.</p>
              <div className="mt-5 flex gap-3">
                <button type="button" onClick={() => setConfirmLogout(false)} className="lb-btn lb-btn-outline flex-1">Vazgeç</button>
                <button type="button" onClick={onLogout} className="lb-btn lb-btn-primary flex-1" style={{ background: 'var(--lb-danger)' }}>Çıkış yap</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}




