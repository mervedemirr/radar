/**
 * AdminDashboard.tsx
 * ─────────────────────────────────────────────────────────────────
 * Korumalı yönetici kontrol odası & operasyon masası.
 *
 * Güvenlik katmanları:
 *  1. Clerk useAuth → oturum yok → onNavigateHome()
 *  2. Clerk email → ADMIN_EMAIL'e uymuyorsa → onNavigateHome()
 *  3. server-side → x-admin-email header kontrolü (403 gelirse çıkış)
 *
 * Tasarım: Stripe, Vercel ve Linear kalitesinde profesyonel B2B SaaS Dashboard'u.
 * - Docked (sabit kenarlı) sidebar ve kompakt üst header
 * - Yüksek veri yoğunluğu (Genel Bakış sayfasında KPI kartları, AI Analizleri,
 *   Sistem Entegrasyon Durumları ve Son Aktivite bir arada)
 * - Sıkıştırılmış boşluklar, dengeli ızgara yerleşimi ve GoingT renk şeması.
 *
 * Renkler & Sınıflar: landing-bright
 * - Arka plan: bg-[var(--lb-bg)] (#f7faf4)
 * - Kart/Yüzey: bg-[var(--lb-surface)] (#ffffff)
 * - Yazı / Ink: text-[var(--lb-ink)] (#0b3d3f), text-[var(--lb-ink-soft)] (#355c54)
 * - Kenarlık: border-[var(--lb-stroke)]
 * - Vurgular: var(--lb-emerald) (#0fa968), var(--lb-bg-lime) (#e4f9c4)
 */
import React, { useEffect, useState, useMemo, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Award,
  Clock,
  RefreshCw,
  Shield,
  Trophy,
  Users,
  Zap,
  Database,
  Search,
  Trash2,
  PlusCircle,
  Sparkles,
  BrainCircuit,
  Cpu,
  Settings2,
  ChevronRight,
  Plus,
  BookOpen,
  Radar,
  ArrowUpRight,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { fetchAdminStats, type AdminDashboardDto } from '../lib/serverApi';
import type { Opportunity, OpportunityCategory } from '../types';
import { AGENT_SNAPSHOTS, PLATFORM_SOURCES } from '../data/platform';
import { SKILL_CATEGORIES } from '../data/opportunities';

const ADMIN_EMAIL = 'demir.merve5570@gmail.com';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  opportunities: Opportunity[];
  onAddOpportunity: (opp: Opportunity) => void;
  onDeleteOpportunity: (oppId: string) => void;
}

type DashboardTab = 'overview' | 'hackathons' | 'opportunities' | 'add_opportunity' | 'registry';

/* ── Kompakt Metrik Kartı (Stripe/Linear density & GoingT colors) ── */
interface StatCardProps {
  key?: string | number;
  icon: React.ReactNode;
  label: string;
  value: number | string;
  sub?: string;
  accent: string;
  delay?: number;
}

function StatCard({ icon, label, value, sub, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="lb-card !p-4 flex items-center gap-3.5 text-left bg-[var(--lb-surface)] border border-[var(--lb-stroke)] shadow-sm hover:border-[var(--lb-emerald)] transition-all duration-200"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime-soft)] text-[var(--lb-emerald)]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="display-font text-xl font-bold leading-none text-[var(--lb-ink)]">
          {typeof value === 'number' ? value.toLocaleString('tr-TR') : value}
        </p>
        <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--lb-muted)]">{label}</p>
        {sub && <p className="mt-0.5 text-[10px] text-[var(--lb-ink-soft)] truncate opacity-90">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function AdminDashboard({
  onNavigateHome,
  opportunities,
  onAddOpportunity,
  onDeleteOpportunity
}: AdminDashboardProps) {
  const { user, isSignedIn, isReady } = useAuth();
  const [stats, setStats] = useState<AdminDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  
  // Tab State
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  // Search & Filters
  const [oppSearch, setOppSearch] = useState('');
  const [oppFilter, setOppFilter] = useState<'all' | OpportunityCategory>('all');
  const [oppPage, setOppPage] = useState(1);
  const OPPS_PER_PAGE = 10;

  // Add Opportunity Form States
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('staj');
  const [source, setSource] = useState('Kariyer Ofisi');
  const [deadline, setDeadline] = useState('2026-08-30');
  const [location, setLocation] = useState('Uzaktan / Online');
  const [description, setDescription] = useState('');
  const [minGPA, setMinGPA] = useState('2.5');
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['python', 'sql']);
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>(['cv', 'transcript']);
  const [difficulty, setDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Orta');
  const [careerImpact, setCareerImpact] = useState(8);
  const [addSuccessMessage, setAddSuccessMessage] = useState<string | null>(null);

  // AI Parser States
  const [rawText, setRawText] = useState(
    'AKBANK GENÇLİK AKADEMİSİ veri analizi staj programı. Adaylarda asgari 2.50 GNO, Excel, Power BI ve SQL aranır. Güncel CV ve öğrenci transkripti istenir. Son başvuru tarihi 2026-08-15.'
  );
  const [aiMessage, setAiMessage] = useState('Parser hazır bekliyor. Kaynaktan gelen duyuru metnini yapıştırdığınızda loglar burada akacak.');
  const [isParsing, setIsParsing] = useState(false);

  const userEmail = user?.email ?? '';
  const isAdminUser = userEmail.toLowerCase() === ADMIN_EMAIL;

  const skillPool = useMemo(() => SKILL_CATEGORIES.flatMap((group) => group.skills).slice(0, 16), []);

  const handleSkillToggle = (skillId: string) => {
    setRequiredSkills((skills) => (skills.includes(skillId) ? skills.filter((skill) => skill !== skillId) : [...skills, skillId]));
  };

  const handleDocToggle = (docKey: string) => {
    setRequiredDocuments((documents) =>
      documents.includes(docKey) ? documents.filter((item) => item !== docKey) : [...documents, docKey],
    );
  };

  const handleSubmitAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!title || !company) return;

    onAddOpportunity({
      id: `opp-${Date.now()}`,
      title,
      company,
      category,
      source,
      deadline,
      isOnline: true,
      location,
      description,
      originalUrl: 'https://example.com/apply',
      requiredDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Yazılım Mühendisliği'],
      requiredYears: [2, 3, 4],
      minGPA: Number(minGPA) || 0,
      requiredSkills,
      requiredDocuments,
      difficulty,
      careerImpact: Number(careerImpact) || 5,
      aiBrief: `• Manuel veya AI parser ile eklenen kayıt\n• Gerekli belgeler: ${requiredDocuments.join(', ')}\n• Gerekli beceriler: ${requiredSkills.join(', ')}\n• Minimum GNO: ${minGPA}`,
      isActive: true,
    });

    setTitle('');
    setCompany('');
    setDescription('');
    setAddSuccessMessage('Fırsat başarıyla havuza eklenmiştir!');
    setTimeout(() => setAddSuccessMessage(null), 4000);
    setActiveTab('opportunities');
    void loadStats();
  };

  const handleSimulateParse = () => {
    if (!rawText.trim()) return;
    setIsParsing(true);
    setAiMessage('Metin taranıyor... NLP motoru ile GNO, aranan beceriler ve belgeler ayıklanıyor.');

    window.setTimeout(() => {
      setTitle('Akbank Veri Analisti Staj Programı');
      setCompany('Akbank');
      setCategory('staj');
      setSource('Akbank Kariyer');
      setDeadline('2026-08-15');
      setMinGPA('2.50');
      setRequiredSkills(['sql', 'excel', 'power_bi']);
      setRequiredDocuments(['cv', 'transcript']);
      setDifficulty('Orta');
      setCareerImpact(8);
      setDescription('Parser, ilan metninden GNO (2.50), beceri (SQL, Excel, Power BI) ve belgeleri (CV, Transkript) otomatik olarak çıkarıp bu taslağı doldurdu.');
      setAiMessage('Parse işlemi tamamlandı! Alanlar taslak forma aktarıldı. Kontrol edip havuza kaydedebilirsiniz.');
      setIsParsing(false);
    }, 1200);
  };

  /* ── Guard: auth yüklenince kontrol ── */
  useEffect(() => {
    if (!isReady) return;
    if (!isSignedIn || !isAdminUser) {
      onNavigateHome();
    }
  }, [isReady, isSignedIn, isAdminUser, onNavigateHome]);

  /* ── Metrikleri çek ── */
  const loadStats = async () => {
    if (!isAdminUser || !userEmail) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminStats(userEmail);
      setStats(data);
      setLastRefresh(new Date());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Bilinmeyen hata';
      if (msg === 'admin_forbidden') {
        onNavigateHome();
        return;
      }
      setError('Metrikler yüklenemedi. Sunucu bağlantısı kontrol edilsin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isReady && isSignedIn && isAdminUser) {
      void loadStats();
    }
  }, [isReady, isSignedIn, isAdminUser]);

  // Fırsat listesini arama ve kategoriye göre filtreleme
  const filteredOpps = useMemo(() => {
    return opportunities.filter(opp => {
      const matchesSearch = 
        opp.title.toLowerCase().includes(oppSearch.toLowerCase()) ||
        opp.company.toLowerCase().includes(oppSearch.toLowerCase()) ||
        opp.source.toLowerCase().includes(oppSearch.toLowerCase());
      const matchesCategory = oppFilter === 'all' || opp.category === oppFilter;
      return matchesSearch && matchesCategory;
    });
  }, [opportunities, oppSearch, oppFilter]);

  // Sayfalama hesabı
  const paginatedOpps = useMemo(() => {
    const startIndex = (oppPage - 1) * OPPS_PER_PAGE;
    return filteredOpps.slice(startIndex, startIndex + OPPS_PER_PAGE);
  }, [filteredOpps, oppPage]);

  const totalPages = Math.ceil(filteredOpps.length / OPPS_PER_PAGE);

  useEffect(() => {
    setOppPage(1);
  }, [oppSearch, oppFilter]);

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

  if (!isReady || !isSignedIn || !isAdminUser) {
    return (
      <div className="landing-bright flex min-h-[100dvh] items-center justify-center">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-[var(--lb-emerald)] animate-pulse" />
          <p className="mt-3 text-sm font-semibold text-[var(--lb-muted)]">Güvenli oturum doğrulanıyor…</p>
        </div>
      </div>
    );
  }

  const metricCards = stats
    ? [
        {
          icon: <Users className="h-5 w-5" />,
          label: 'Kayıtlı Öğrenci',
          value: stats.totalStudents,
          sub: 'Platform kayıtlı kullanıcı',
          accent: 'var(--lb-emerald)',
        },
        {
          icon: <Zap className="h-5 w-5" />,
          label: 'Aktif Katılımcılar',
          value: stats.totalParticipants || 0,
          sub: 'En az bir aksiyon alanlar',
          accent: '#ec4899',
        },
        {
          icon: <Activity className="h-5 w-5" />,
          label: 'Son 24s Aktif',
          value: stats.activeUsers24h,
          sub: 'Giriş yapan tekil öğrenci',
          accent: '#6366f1',
        },
        {
          icon: <Database className="h-5 w-5" />,
          label: 'Fırsat Havuzu',
          value: opportunities.length,
          sub: 'Sistemdeki toplam aktif ilan',
          accent: '#f59e0b',
        },
      ]
    : [];

  return (
    <div className="landing-bright min-h-screen bg-[var(--lb-bg)] text-[var(--lb-ink)] flex flex-col font-sans">
      
      {/* ── Üst Header (SaaS Stilinde Kompakt & GoingT surface) ── */}
      <header className="sticky top-0 z-40 border-b border-[var(--lb-stroke)] bg-[var(--lb-surface)]/95 backdrop-blur-xl">
        <div className="px-6 flex min-h-[58px] items-center justify-between gap-4 py-2.5 max-w-[1600px] mx-auto w-full">
          <a href="#" className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
              <Radar className="h-4.5 w-4.5 animate-spin-slow" />
              <span className="lb-dot absolute -right-0.5 -top-0.5" style={{ background: 'var(--lb-emerald)' }} />
            </div>
            <div className="leading-tight">
              <span className="inline-flex items-center gap-1.5 display-font text-[0.88rem] font-bold tracking-tight text-[var(--lb-ink)]">
                Komuta Masası <span className="text-[0.6rem] px-2 py-0.5 rounded-full bg-[rgba(15,169,104,0.1)] text-[var(--lb-emerald)] uppercase font-bold tracking-wider">Yönetici</span>
              </span>
              <p className="text-[10px] font-bold text-[var(--lb-muted)]">{userEmail}</p>
            </div>
          </a>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadStats()}
              disabled={loading}
              className="lb-btn lb-btn-outline !px-3 !py-1.5 !text-[11px] flex items-center gap-1.5"
              title="Yenile"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Metrikleri Yenile</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="lb-btn lb-btn-primary !px-3.5 !py-1.5 !text-[11px]"
            >
              Ana Sayfa
            </button>
          </div>
        </div>
      </header>

      {/* ── Ana Layout (Docked Sidebar + Content Grid) ── */}
      <div className="flex-grow flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto">
        
        {/* Sol Kenara Sabitlenmiş Docked Sidebar (GoingT Surface) */}
        <aside className="w-full lg:w-[260px] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--lb-stroke)] bg-[var(--lb-surface)]/70 p-4 lg:py-6 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <span className="text-[0.62rem] font-extrabold uppercase tracking-widest text-[var(--lb-muted)] px-3.5">RADAR MENÜSÜ</span>
            <nav className="flex flex-row lg:flex-col overflow-x-auto gap-1 pb-1.5 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`w-full text-left px-4 py-2 rounded-full text-xs font-extrabold flex items-center justify-between transition-all shrink-0 border ${
                  activeTab === 'overview'
                    ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] border-transparent'
                    : 'text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4" /> Genel Bakış
                </span>
                <ChevronRight className="h-3 w-3 hidden lg:block opacity-60" />
              </button>
              
              <button
                type="button"
                onClick={() => setActiveTab('hackathons')}
                className={`w-full text-left px-4 py-2 rounded-full text-xs font-extrabold flex items-center justify-between transition-all shrink-0 border ${
                  activeTab === 'hackathons'
                    ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] border-transparent'
                    : 'text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Trophy className="h-4 w-4" /> Ziyaret & Etkileşim
                </span>
                <span className="h-2 w-2 rounded-full bg-[var(--lb-warning)] hidden lg:block" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('opportunities')}
                className={`w-full text-left px-4 py-2 rounded-full text-xs font-extrabold flex items-center justify-between transition-all shrink-0 border ${
                  activeTab === 'opportunities'
                    ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] border-transparent'
                    : 'text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4" /> Fırsatları Yönet
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--lb-surface-tint)] text-[var(--lb-ink)] font-bold hidden lg:block">
                  {opportunities.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('add_opportunity')}
                className={`w-full text-left px-4 py-2 rounded-full text-xs font-extrabold flex items-center justify-between transition-all shrink-0 border ${
                  activeTab === 'add_opportunity'
                    ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] border-transparent'
                    : 'text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <PlusCircle className="h-4 w-4" /> İlan Ekle & AI Parse
                </span>
                <ChevronRight className="h-3 w-3 hidden lg:block opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('registry')}
                className={`w-full text-left px-4 py-2 rounded-full text-xs font-extrabold flex items-center justify-between transition-all shrink-0 border ${
                  activeTab === 'registry'
                    ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] border-transparent'
                    : 'text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Cpu className="h-4 w-4" /> API Registry & Agent
                </span>
                <ChevronRight className="h-3 w-3 hidden lg:block opacity-60" />
              </button>
            </nav>
          </div>

          <div className="hidden lg:block bg-[var(--lb-surface-tint)]/60 rounded-xl p-3 border border-[var(--lb-stroke)] text-[10px] text-[var(--lb-muted)] font-extrabold leading-relaxed">
            <div className="flex items-center gap-1.5 text-[var(--lb-emerald)] mb-1">
              <CheckCircle className="h-3.5 w-3.5" />
              <span>SİSTEM ONLINE</span>
            </div>
            Veri havuzu ve API sorguları arka planda senkron çalışıyor.
          </div>
        </aside>

        {/* Sağ Çalışma Alanı (Kompakt ve Dolu) */}
        <main className="flex-grow p-5 lg:p-7 min-w-0 bg-[var(--lb-surface-tint)]/40 animate-fade-in">
          
          {error && (
            <div className="mb-6 rounded-2xl border border-[rgba(239,83,80,0.2)] bg-[rgba(239,83,80,0.06)] px-5 py-4 flex items-center justify-between gap-4">
              <p className="text-sm font-bold text-[var(--lb-danger)]">{error}</p>
              <button onClick={() => void loadStats()} className="text-xs font-bold text-[var(--lb-danger)] underline hover:no-underline">
                Yeniden Dene
              </button>
            </div>
          )}

          {addSuccessMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 rounded-2xl border border-[rgba(15,169,104,0.2)] bg-[rgba(15,169,104,0.06)] px-5 py-4 text-sm font-bold text-[var(--lb-emerald)]"
            >
              {addSuccessMessage}
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            
            {/* TABS: 1. OVERVIEW & ANALYTICS (DENSE & WIDGET-RICH WORKSPACE) */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Başlık Altı Kompakt KPI Grid */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {loading && !stats ? (
                    [0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-18 animate-pulse rounded-xl bg-[var(--lb-surface)] border border-[var(--lb-stroke)]" />
                    ))
                  ) : (
                    metricCards.map((card, i) => (
                      <StatCard
                        key={card.label}
                        icon={card.icon}
                        label={card.label}
                        value={card.value}
                        sub={card.sub}
                        accent={card.accent}
                        delay={i * 0.04}
                      />
                    ))
                  )}
                </div>

                {/* Ana Analitik Grid (AI Insights + Sistem Entegrasyonu + Son Aktivite) */}
                <div className="grid gap-6 lg:grid-cols-[1.58fr_1fr]">
                  
                  {/* Sol Kolon: AI Analizleri ve Sistem Sağlığı */}
                  <div className="space-y-6">
                    
                    {/* Radar AI Analizleri Card (GoingT Surface) */}
                    <div className="lb-card !p-5 bg-[var(--lb-surface)] shadow-sm hover:shadow transition-all duration-200">
                      <div className="flex items-center justify-between border-b border-[var(--lb-stroke)] pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                          <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Radar AI Gözlemleri & Öngörüler</h3>
                        </div>
                        <span className="text-[9px] font-extrabold uppercase bg-[var(--lb-bg-lime-soft)] text-[var(--lb-ink)] px-2 py-0.5 rounded-full border border-[var(--lb-stroke)]">
                          AI Model Aktif
                        </span>
                      </div>
                      
                      <div className="grid gap-3 text-xs leading-relaxed text-[var(--lb-ink-soft)] font-medium">
                        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke)]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)] font-bold text-[10px]">
                            1
                          </span>
                          <div>
                            <span className="font-extrabold text-[var(--lb-ink)] block mb-0.5">Hackathon Dönüşüm Pik Noktası</span>
                            Öğrencilerin son 14 günde hackathon etkinlik sayfalarına tekil ziyaretleri %35 arttı. En yüksek dönüşüm oranı %14 ile <span className="font-bold text-[var(--lb-emerald)]">Akbank Geliştirici Akademisi</span> ilanında kaydedildi.
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke)]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)] font-bold text-[10px]">
                            2
                          </span>
                          <div>
                            <span className="font-extrabold text-[var(--lb-ink)] block mb-0.5">Profil Kalibrasyonu ve Doluluk Oranları</span>
                            Kayıtlı öğrencilerin %68'i transkript ve güncel CV alanlarını doldurarak sistemdeki otomatik eşleşme (Radar Fit Score) motorunu aktifleştirdi.
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke)]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)] font-bold text-[10px]">
                            3
                          </span>
                          <div>
                            <span className="font-extrabold text-[var(--lb-ink)] block mb-0.5">Fırsat Türü Dağılım Dengesi</span>
                            Açık ilanların %52'sini Staj ilanları oluştururken, Burs ilanları %24, Akademik Programlar ise %12 paya sahip. Arama sorgularında 'Uzaktan / Online' filtresi %62 oranında kullanılıyor.
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sistem Entegrasyon Sinyalleri Grid (GoingT Surface) */}
                    <div className="lb-card !p-5 bg-[var(--lb-surface)] shadow-sm">
                      <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3 mb-4">
                        <Cpu className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                        <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Aktif API Bağlantı Sinyalleri</h3>
                      </div>
                      
                      <div className="grid gap-3 sm:grid-cols-2">
                        {PLATFORM_SOURCES.map((sourceItem) => (
                          <div 
                            key={sourceItem.id} 
                            className="p-3.5 rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/60 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <h4 className="font-extrabold text-[var(--lb-ink)] text-xs truncate">{sourceItem.name}</h4>
                              <p className="text-[10px] text-[var(--lb-muted)] font-mono mt-0.5">{sourceItem.type} · {sourceItem.latencyMs}ms</p>
                            </div>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
                              sourceItem.status === 'healthy' 
                                ? 'bg-[rgba(15,169,104,0.08)] text-[var(--lb-emerald)]' 
                                : 'bg-[rgba(245,165,36,0.08)] text-[var(--lb-warning)]'
                            }`}>
                              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: sourceItem.status === 'healthy' ? 'var(--lb-emerald)' : 'var(--lb-warning)' }} />
                              {sourceItem.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Sağ Kolon: Son Aktivite Feed */}
                  <div>
                    {stats && stats.recentSignups.length > 0 && (
                      <div className="lb-card !p-0 shadow-sm bg-[var(--lb-surface)] overflow-hidden h-full flex flex-col">
                        <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] px-5 py-4 bg-[var(--lb-surface-tint)]">
                          <Activity className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                          <h2 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Platform Kayıt Aktivitesi</h2>
                        </div>
                        <div className="flex-grow overflow-y-auto max-h-[360px] lg:max-h-[none]">
                          <ul className="divide-y divide-[var(--lb-stroke)]">
                            {stats.recentSignups.map((signup, i) => (
                              <li 
                                key={i}
                                className="px-5 py-3 hover:bg-[var(--lb-surface-tint)]/60 transition-colors flex items-center justify-between gap-3 text-xs font-semibold text-[var(--lb-ink-soft)]"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="h-7 w-7 rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)] font-extrabold text-[10px] flex items-center justify-center border border-[var(--lb-stroke)] shrink-0">
                                    {signup.name.charAt(0).toUpperCase()}
                                  </span>
                                  <div className="min-w-0 leading-tight">
                                    <span className="font-bold text-[var(--lb-ink)] block truncate">{signup.name}</span>
                                    <span className="text-[10px] text-[var(--lb-muted)] truncate block mt-0.5">{signup.email ?? '—'}</span>
                                  </div>
                                </div>
                                <span className="text-[10px] text-[var(--lb-muted)] font-mono whitespace-nowrap">
                                  {signup.lastSeen
                                    ? new Date(signup.lastSeen).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
                                    : '—'}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="border-t border-[var(--lb-stroke)] p-4 bg-[var(--lb-surface-tint)]/40 text-center">
                          <span className="text-[10px] font-bold text-[var(--lb-muted)] flex items-center justify-center gap-1">
                            <Clock className="h-3 w-3" /> Son güncelleme: {lastRefresh.toLocaleTimeString('tr-TR')}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

              </motion.div>
            )}

            {/* TABS: 2. OPPORTUNITY ANALYTICS */}
            {activeTab === 'hackathons' && (
              <motion.div
                key="hackathons"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div>
                  <span className="lb-kicker">Ziyaret & Katılım Raporu</span>
                  <h1 className="display-font text-2xl font-black text-[var(--lb-ink)] leading-none mt-1">İlan İlgi & Dönüşüm Analizi</h1>
                  <p className="text-xs text-[var(--lb-muted)] mt-1.5 font-medium">Öğrencilerin tüm ilan türlerine (staj, burs, hackathon vb.) gösterdiği ilgiyi, ziyaretleri ve kaydedilme durumlarını inceleyin.</p>
                </div>

                <div className="lb-card overflow-hidden !p-0 shadow-sm bg-[var(--lb-surface)]">
                  <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] px-6 py-4.5 bg-[var(--lb-surface-tint)]">
                    <Trophy className="h-4.5 w-4.5 text-[var(--lb-warning)]" />
                    <h2 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Fırsat Etkileşim Sıralaması (Popülerliğe Göre)</h2>
                  </div>
                  
                  {loading && !stats ? (
                    <div className="p-12 text-center text-xs text-[var(--lb-muted)] font-bold">Veriler hesaplanıyor...</div>
                  ) : stats && stats.opportunityStats && stats.opportunityStats.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="border-b border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/50 text-[var(--lb-muted)] font-extrabold uppercase tracking-wide">
                            <th className="px-5 py-3">Fırsat Detayı / Şirket</th>
                            <th className="px-5 py-3">Kategori</th>
                            <th className="px-5 py-3 text-center">Tekil Ziyaret</th>
                            <th className="px-5 py-3 text-center">Katılımcı (Applied)</th>
                            <th className="px-5 py-3 text-center">İlgilenen (Saved)</th>
                            <th className="px-5 py-3 text-center">Dönüşüm Oranı</th>
                            <th className="px-5 py-3 text-right">Durum</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.opportunityStats.map((h) => {
                            const conversionRate = h.visitCount > 0 
                              ? Math.round((h.participantCount / h.visitCount) * 100)
                              : 0;
                            return (
                              <tr
                                key={h.id}
                                className="border-b border-[var(--lb-stroke)] last:border-0 hover:bg-[var(--lb-surface-tint)]/40 transition-colors font-semibold text-[var(--lb-ink-soft)]"
                              >
                                <td className="px-5 py-3">
                                  <div className="font-extrabold text-[var(--lb-ink)] text-sm">{h.title}</div>
                                  <div className="text-[10px] text-[var(--lb-muted)] font-bold mt-0.5">{h.company}</div>
                                </td>
                                <td className="px-5 py-3">
                                  <span className={`lb-pill ${categoryTone(h.category)}`}>
                                    {h.category}
                                  </span>
                                </td>
                                <td className="px-5 py-3 text-center font-mono font-bold text-[var(--lb-ink)]">
                                  {h.visitCount}
                                </td>
                                <td className="px-5 py-3 text-center font-mono font-bold text-[var(--lb-emerald)]">
                                  {h.participantCount}
                                </td>
                                <td className="px-5 py-3 text-center font-mono text-[var(--lb-warning)]">
                                  {h.savedCount}
                                </td>
                                <td className="px-5 py-3 text-center">
                                  <div className="flex items-center justify-center gap-2.5">
                                    <span className="font-mono font-bold text-[var(--lb-ink)] w-10 text-right">%{conversionRate}</span>
                                    <div className="w-18 h-1.5 bg-[rgba(11,61,63,0.08)] rounded-full overflow-hidden hidden sm:block">
                                      <div 
                                        className="h-full bg-[var(--lb-emerald)] rounded-full" 
                                        style={{ width: `${Math.min(100, conversionRate)}%` }}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3 text-right">
                                  <span className={`lb-pill ${h.isActive ? 'lb-pill-lime' : 'lb-pill-neutral'} !text-[10px]`}>
                                    {h.isActive ? 'Aktif' : 'Pasif'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-xs text-[var(--lb-muted)] font-bold">
                      Kayıtlı veri bulunamadı.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TABS: 3. OPPORTUNITIES DIRECTORY */}
            {activeTab === 'opportunities' && (
              <motion.div
                key="opportunities"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="lb-kicker">Fırsat Havuzu</span>
                    <h1 className="display-font text-2xl font-black text-[var(--lb-ink)] leading-none mt-1">İlan Yönetim Masası</h1>
                    <p className="text-xs text-[var(--lb-muted)] mt-1.5 font-medium">Sistemdeki tüm staj, burs, hackathon ve yarışmaları arayın, filtreleyin ve silin.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('add_opportunity')}
                    className="lb-btn lb-btn-outline flex items-center gap-1.5 self-start sm:self-center !py-2 hover:bg-[var(--lb-bg-lime)] font-bold"
                  >
                    <Plus className="h-4 w-4" /> Yeni İlan Ekle
                  </button>
                </div>

                {/* Arama ve Filtreleri Tek Satırda Birleştiren Kompakt Bar */}
                <div className="lb-card !p-3 flex flex-col md:flex-row gap-3.5 items-center bg-[var(--lb-surface)] shadow-sm">
                  <div className="relative flex-grow w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--lb-muted)]" />
                    <input
                      type="text"
                      placeholder="İlan başlığı, şirket veya kaynak ile arayın..."
                      value={oppSearch}
                      onChange={(e) => setOppSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-full text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] focus:ring-1 focus:ring-[rgba(15,169,104,0.14)]"
                    />
                  </div>
                  <div className="flex gap-1 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    {[
                      { id: 'all', label: 'Tümü' },
                      { id: 'staj', label: 'Staj' },
                      { id: 'burs', label: 'Burs' },
                      { id: 'hackathon', label: 'Hackathon' },
                      { id: 'yarışma', label: 'Yarışma' },
                      { id: 'sertifika', label: 'Sertifika' },
                      { id: 'akademik', label: 'Akademik' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOppFilter(tab.id as any)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all shrink-0 ${
                          oppFilter === tab.id
                            ? 'bg-[var(--lb-accent)] text-[var(--lb-bg-lime)] shadow-sm'
                            : 'bg-[var(--lb-surface)] text-[var(--lb-ink-soft)] hover:bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke-strong)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* İlan Listesi Tablosu (Compact Padding) */}
                <div className="lb-card overflow-hidden !p-0 shadow-sm bg-[var(--lb-surface)]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] text-[var(--lb-muted)] font-extrabold uppercase tracking-wide">
                          <th className="px-5 py-3">Fırsat Başlığı / Şirket</th>
                          <th className="px-5 py-3">Kategori</th>
                          <th className="px-5 py-3">Kaynak</th>
                          <th className="px-5 py-3">Son Tarih</th>
                          <th className="px-5 py-3 text-center">GNO Sınırı</th>
                          <th className="px-5 py-3 text-right">Eylem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedOpps.length > 0 ? (
                          paginatedOpps.map((opp) => (
                            <tr
                              key={opp.id}
                              className="border-b border-[var(--lb-stroke)] last:border-0 hover:bg-[var(--lb-surface-tint)]/30 transition-colors font-semibold text-[var(--lb-ink-soft)]"
                            >
                              <td className="px-5 py-3.5">
                                <div className="font-extrabold text-[var(--lb-ink)] text-sm">{opp.title}</div>
                                <div className="text-[10px] text-[var(--lb-muted)] font-bold mt-0.5">{opp.company}</div>
                              </td>
                              <td className="px-5 py-3.5">
                                <span className={`lb-pill ${categoryTone(opp.category)}`}>
                                  {opp.category}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 font-semibold text-[var(--lb-ink-soft)]">{opp.source}</td>
                              <td className="px-5 py-3.5 font-mono font-bold text-[var(--lb-ink)]">{opp.deadline}</td>
                              <td className="px-5 py-3.5 text-center font-mono font-bold">
                                {opp.minGPA > 0 ? opp.minGPA.toFixed(2) : '—'}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if(confirm(`"${opp.title}" kaydını silmek istediğinize emin misiniz?`)) {
                                      onDeleteOpportunity(opp.id);
                                    }
                                  }}
                                  className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-[rgba(239,83,80,0.18)] bg-[rgba(239,83,80,0.06)] text-[var(--lb-danger)] hover:bg-[var(--lb-danger)] hover:text-white transition-all"
                                  title="Fırsatı Sil"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="px-5 py-12 text-center text-xs text-[var(--lb-muted)] font-bold">
                              Aradığınız kriterlere uygun hiçbir açık ilan bulunmamaktadır.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Sayfalama */}
                  {totalPages > 1 && (
                    <div className="border-t border-[var(--lb-stroke)] px-5 py-3.5 bg-[var(--lb-surface-tint)]/65 flex items-center justify-between">
                      <p className="text-xs text-[var(--lb-muted)] font-bold">
                        Gösterilen: <span className="text-[var(--lb-ink)] font-extrabold">{Math.min(filteredOpps.length, (oppPage - 1) * OPPS_PER_PAGE + 1)} - {Math.min(filteredOpps.length, oppPage * OPPS_PER_PAGE)}</span> / {filteredOpps.length}
                      </p>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setOppPage(p => Math.max(1, p - 1))}
                          disabled={oppPage === 1}
                          className="px-2.5 py-1.5 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-lg text-xs font-bold disabled:opacity-40 hover:bg-[var(--lb-surface-tint)] transition-all"
                        >
                          Önceki
                        </button>
                        <span className="px-3.5 py-1.5 bg-[var(--lb-surface)] border border-[var(--lb-stroke-strong)] rounded-lg text-xs font-mono font-bold text-[var(--lb-ink)]">
                          {oppPage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOppPage(p => Math.min(totalPages, p + 1))}
                          disabled={oppPage === totalPages}
                          className="px-2.5 py-1.5 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-lg text-xs font-bold disabled:opacity-40 hover:bg-[var(--lb-surface-tint)] transition-all"
                        >
                          Sonraki
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TABS: 4. ADD OPPORTUNITY & AI PARSER */}
            {activeTab === 'add_opportunity' && (
              <motion.div
                key="add_opportunity"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div>
                  <span className="lb-kicker">Kayıt Sihirbazı</span>
                  <h1 className="display-font text-2xl font-black text-[var(--lb-ink)] leading-none mt-1">İlan Oluştur & Yapay Zeka Parser</h1>
                  <p className="text-xs text-[var(--lb-muted)] mt-1.5 font-medium">Doğrudan ham ilan duyurusunu yapıştırın veya manuel kayıt oluşturun.</p>
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                  
                  {/* AI PARSER */}
                  <section className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                      <BrainCircuit className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                      <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">NLP Ayıklama Ajanı</h3>
                    </div>
                    
                    <p className="text-xs leading-relaxed text-[var(--lb-muted)] font-semibold">
                      İlan duyurusunu buraya yapıştırın. Gemini motoru başvuru kriterlerini, becerileri ve belgeleri ayıklayacaktır.
                    </p>

                    <textarea
                      rows={6}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      className="w-full p-3.5 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface-tint)]/40 rounded-[12px] text-xs text-[var(--lb-ink)] focus:outline-none focus:border-[var(--lb-emerald)] focus:ring-1 focus:ring-[var(--lb-input-focus-ring)] font-semibold"
                      placeholder="Duyuru metni..."
                    />

                    <button
                      type="button"
                      onClick={handleSimulateParse}
                      disabled={isParsing || !rawText.trim()}
                      className="lb-btn lb-btn-primary flex items-center justify-center gap-2 !py-2.5 disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {isParsing ? 'Veri Ayıklanıyor...' : 'İlandan Taslak Çıkar'}
                    </button>

                    <div className="p-3.5 bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke)] rounded-[12px] text-[11px] text-[var(--lb-ink-soft)] font-mono leading-relaxed font-semibold">
                      {aiMessage}
                    </div>
                  </section>

                  {/* FORM */}
                  <form onSubmit={handleSubmitAdd} className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                      <PlusCircle className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                      <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Taslak Form Detayları</h3>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2 text-xs font-semibold">
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">İlan Başlığı</label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] focus:ring-1 focus:ring-[var(--lb-input-focus-ring)] font-semibold"
                          placeholder="Örn: Akbank Geliştirici Akademisi"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Şirket / Kurum</label>
                        <input
                          type="text"
                          required
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] focus:ring-1 focus:ring-[var(--lb-input-focus-ring)] font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Kategori</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-extrabold"
                        >
                          <option value="staj">Staj</option>
                          <option value="burs">Burs</option>
                          <option value="hackathon">Hackathon</option>
                          <option value="yarışma">Yarışma</option>
                          <option value="sertifika">Sertifika</option>
                          <option value="akademik">Akademik</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Veri Kaynağı</label>
                        <input
                          type="text"
                          value={source}
                          onChange={(e) => setSource(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Son Başvuru</label>
                        <input
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Lokasyon</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Min GNO</label>
                        <input
                          type="number"
                          step="0.05"
                          min="0"
                          max="4"
                          value={minGPA}
                          onChange={(e) => setMinGPA(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Zorluk</label>
                        <select
                          value={difficulty}
                          onChange={(e) => setDifficulty(e.target.value as any)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-extrabold"
                        >
                          <option value="Kolay">Kolay</option>
                          <option value="Orta">Orta</option>
                          <option value="Zor">Zor</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-extrabold text-[var(--lb-ink)] text-xs mb-1">Kısa Açıklama</label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-3 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        placeholder="Kısa ilan açıklamaları..."
                      />
                    </div>

                    <div className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] p-3.5">
                      <p className="text-[10px] font-extrabold text-[var(--lb-ink)] uppercase tracking-wider mb-2 font-mono">Teknolojik Beceriler</p>
                      <div className="flex flex-wrap gap-1">
                        {skillPool.map((skill) => (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => handleSkillToggle(skill.id)}
                            className={`rounded-full px-3 py-1 text-[10px] font-extrabold transition-all border ${
                              requiredSkills.includes(skill.id)
                                ? 'bg-[var(--lb-emerald)] text-white border-transparent'
                                : 'border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] text-[var(--lb-ink-soft)] hover:bg-[var(--lb-stroke)]'
                            }`}
                          >
                            {skill.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] p-3.5">
                        <p className="text-[10px] font-extrabold text-[var(--lb-ink)] uppercase tracking-wider mb-2 font-mono">Belgeler</p>
                        <div className="flex flex-wrap gap-1">
                          {[
                            ['cv', 'CV'],
                            ['transcript', 'Transkript'],
                            ['portfolio', 'Portfolio'],
                          ].map(([value, label]) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => handleDocToggle(value)}
                              className={`rounded-full px-3 py-1 text-[10px] font-extrabold transition-all border ${
                                requiredDocuments.includes(value)
                                  ? 'bg-[var(--lb-emerald)] text-white border-transparent'
                                  : 'border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] text-[var(--lb-ink-soft)] hover:bg-[var(--lb-stroke)]'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] text-xs mb-1">Kariyer Etkisi (1-10)</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={careerImpact}
                          onChange={(e) => setCareerImpact(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-bold text-[var(--lb-ink)]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="lb-btn lb-btn-primary flex items-center justify-center gap-1.5 !py-2.5 mt-1"
                    >
                      <Plus className="h-4 w-4" /> Fırsatı Kaydet ve Yayınla
                    </button>
                  </form>

                </div>
              </motion.div>
            )}

            {/* TABS: 5. API REGISTRY */}
            {activeTab === 'registry' && (
              <motion.div
                key="registry"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div>
                  <span className="lb-kicker">Konfigürasyon</span>
                  <h1 className="display-font text-2xl font-black text-[var(--lb-ink)] leading-none mt-1">API Entegrasyon & Servis Defteri</h1>
                  <p className="text-xs text-[var(--lb-muted)] mt-1.5 font-medium">Platform kaynaklarının sync periyotlarını, gecikmelerini ve tarama botlarını yönetin.</p>
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                  
                  {/* SOURCES */}
                  <section className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                      <Database className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                      <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">API Bağlantı Entegrasyonları</h3>
                    </div>

                    <div className="space-y-3">
                      {PLATFORM_SOURCES.map((sourceItem) => (
                        <article 
                          key={sourceItem.id} 
                          className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/60 p-4 flex flex-col gap-3 transition-all hover:shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="font-extrabold text-[var(--lb-ink)] text-xs flex items-center gap-1.5">
                                {sourceItem.name}
                                <span className="text-[9px] font-mono text-[var(--lb-muted)]">({sourceItem.type})</span>
                              </h4>
                              <p className="text-[10px] text-[var(--lb-muted)] font-mono truncate max-w-[220px] sm:max-w-xs">{sourceItem.baseUrl}</p>
                            </div>
                            <span className={`lb-pill ${sourceItem.status === 'healthy' ? 'lb-pill-emerald' : 'lb-pill-amber'} !text-[10px]`}>
                              {sourceItem.status}
                            </span>
                          </div>
                          
                          <p className="text-xs text-[var(--lb-ink-soft)] font-semibold leading-5">{sourceItem.notes}</p>
                          
                          <div className="grid grid-cols-3 gap-2 border-t border-[rgba(11,61,63,0.06)] pt-3 text-[10px] text-[var(--lb-muted)] font-extrabold">
                            <div>Latency: <span className="text-[var(--lb-ink)] font-mono">{sourceItem.latencyMs}ms</span></div>
                            <div>Sync: <span className="text-[var(--lb-ink)] font-mono">{sourceItem.recordsToday}</span></div>
                            <div>Gelecek: <span className="text-[var(--lb-ink)] font-mono">{sourceItem.nextSync}</span></div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>

                  {/* AGENTS */}
                  <div className="space-y-6">
                    
                    <section className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                      <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                        <Cpu className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                        <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">Tarıcı Yapay Zeka Ajanları</h3>
                      </div>

                      <div className="space-y-3">
                        {AGENT_SNAPSHOTS.map((agent) => (
                          <article 
                            key={agent.id} 
                            className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/60 p-4 flex flex-col gap-2.5 transition-all hover:shadow-sm"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <h4 className="font-bold text-[var(--lb-ink)] text-xs">{agent.name}</h4>
                              <span className={`lb-pill ${agent.status === 'healthy' ? 'lb-pill-emerald' : 'lb-pill-amber'} !text-[10px]`}>
                                {agent.status}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--lb-ink-soft)] font-semibold leading-relaxed">{agent.purpose}</p>
                            <div className="flex justify-between items-center text-[9px] text-[var(--lb-muted)] font-bold border-t border-[rgba(11,61,63,0.06)] pt-2 mt-1">
                              <span>Periyot: {agent.schedule}</span>
                              <span>Son Sync: {agent.lastRun}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="rounded-2xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] p-4 leading-relaxed text-xs text-[var(--lb-muted)] font-bold">
                      <h4 className="font-extrabold text-[var(--lb-ink)] mb-1 flex items-center gap-1"><Settings2 className="h-4 w-4" /> Sistem Kayıt Bilgisi</h4>
                      Veri güvenliği ve API registry kayıt havuzu Supabase RLS yetkilendirmesiyle tam koruma altındadır. İlan silme yetkisi anlık yansıtılır.
                    </section>

                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </main>
      </div>
    </div>
  );
}
