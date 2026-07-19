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
  AlertTriangle,
  FileText,
  Tag
} from 'lucide-react';
import RadarBrandIcon from './RadarBrandIcon';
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

  // New States for AI Opportunity Assistant & Real-time validation
  const [originalUrl, setOriginalUrl] = useState('');
  const [organization, setOrganization] = useState('');
  const [summary, setSummary] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [opportunityType, setOpportunityType] = useState<string>('Internship');
  const [requiredDepartments, setRequiredDepartments] = useState<string[]>(['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği']);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{ missingFields: string[]; explanation: string } | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');

  // AI Parser States
  const [rawText, setRawText] = useState(
    'AKBANK GENÇLİK AKADEMİSİ veri analizi staj programı. Adaylarda asgari 2.50 GNO, Excel, Power BI ve SQL aranır. Güncel CV ve öğrenci transkripti istenir. Son başvuru tarihi 2026-08-15.'
  );
  const [aiMessage, setAiMessage] = useState('Parser hazır bekliyor. Kaynaktan gelen duyuru metnini yapıştırdığınızda loglar burada akacak.');
  const [isParsing, setIsParsing] = useState(false);

  const userEmail = user?.email ?? '';
  const isAdminUser = userEmail.toLowerCase() === ADMIN_EMAIL;

  const skillPool = useMemo(() => SKILL_CATEGORIES.flatMap((group) => group.skills).slice(0, 16), []);

  // Real-time Confidence Score and Missing Fields Calculation
  const realTimeAnalysis = useMemo(() => {
    const missing: string[] = [];
    let score = 100;

    if (!title.trim()) {
      missing.push('İlan Başlığı');
      score -= 25;
    }
    if (!company.trim()) {
      missing.push('Şirket / Kurum');
      score -= 25;
    }
    if (!deadline.trim()) {
      missing.push('Son Başvuru Tarihi');
      score -= 15;
    }
    if (!description.trim()) {
      missing.push('Açıklama');
      score -= 15;
    } else if (description.trim().length < 30) {
      missing.push('Açıklama (Çok kısa)');
      score -= 5;
    }
    if (!originalUrl.trim()) {
      missing.push('Başvuru Linki');
      score -= 10;
    }
    if (!summary.trim()) {
      missing.push('Fırsat Özeti (Summary)');
      score -= 10;
    }

    return {
      missingFields: missing,
      confidenceScore: Math.max(0, score)
    };
  }, [title, company, deadline, description, originalUrl, summary]);

  // Real-time Duplicate Risk Calculation
  const duplicateRisk = useMemo(() => {
    if (!title.trim() || !company.trim()) return { level: 'Düşük (%0)', score: 0 };

    const clean = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
    const cTitle = clean(title);
    const cCompany = clean(company);

    let maxSim = 0;
    let matchedOppTitle = '';

    opportunities.forEach(opp => {
      const oTitle = clean(opp.title);
      const oCompany = clean(opp.company || opp.organization || '');

      if (cCompany === oCompany || oCompany.includes(cCompany) || cCompany.includes(oCompany)) {
        let sim = 0;
        if (cTitle === oTitle) {
          sim = 1.0;
        } else {
          const t1 = new Set(cTitle.split(' '));
          const t2 = new Set(oTitle.split(' '));
          const intersection = new Set([...t1].filter(x => t2.has(x)));
          sim = intersection.size / Math.max(t1.size, t2.size);
        }
        if (sim > maxSim) {
          maxSim = sim;
          matchedOppTitle = opp.title;
        }
      }
    });

    if (maxSim >= 0.85) {
      return { level: `Yüksek (%${Math.round(maxSim * 100)}) — "${matchedOppTitle}" ile çakışıyor!`, score: maxSim };
    } else if (maxSim >= 0.4) {
      return { level: `Orta (%${Math.round(maxSim * 100)}) — "${matchedOppTitle}" ile benzer.`, score: maxSim };
    }
    return { level: 'Düşük (%0)', score: 0 };
  }, [title, company, opportunities]);

  // Real-time AI Match Readiness Calculation
  const aiMatchReadiness = useMemo(() => {
    const checks = {
      skills: requiredSkills.length > 0,
      gpa: Number(minGPA) > 0,
      departments: requiredDepartments.length > 0 && requiredDepartments[0] !== '',
      description: description.trim().length > 50
    };

    const readyCount = Object.values(checks).filter(Boolean).length;
    const pct = Math.round((readyCount / 4) * 100);

    return {
      checks,
      pct,
      status: pct === 100 ? 'Hazır (Mükemmel Eşleşme)' : 'Kısmi Hazır (Düşük Doğruluk)'
    };
  }, [requiredSkills, minGPA, requiredDepartments, description]);

  const handleSkillToggle = (skillId: string) => {
    setRequiredSkills((skills) => (skills.includes(skillId) ? skills.filter((skill) => skill !== skillId) : [...skills, skillId]));
  };

  const handleDocToggle = (docKey: string) => {
    setRequiredDocuments((documents) =>
      documents.includes(docKey) ? documents.filter((item) => item !== docKey) : [...documents, docKey],
    );
  };

  // Call backend assistant API
  const callAssistantApi = async (action: string, payload: any) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/admin/assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail,
        },
        body: JSON.stringify({ action, payload }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `API error: ${response.status}`);
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'API responded with success: false');
      }
      return data.result;
    } catch (err: any) {
      console.error('callAssistantApi error:', err);
      throw err;
    }
  };

  const handleAiFill = async () => {
    setIsParsing(true);
    setAiMessage('Yapay zeka ilan verilerini analiz edip çıkarıyor...');
    try {
      const result = await callAssistantApi('generateOpportunity', {
        url: originalUrl,
        title,
        text: rawText,
      });

      if (result) {
        if (result.title) setTitle(result.title);
        if (result.company) setCompany(result.company);
        if (result.organization) setOrganization(result.organization);
        if (result.category) setCategory(result.category as any);
        if (result.opportunityType) setOpportunityType(result.opportunityType);
        if (result.isOnline !== undefined) setIsOnline(result.isOnline);
        if (result.location) setLocation(result.location);
        if (result.deadline) setDeadline(result.deadline);
        if (result.minGPA !== undefined) setMinGPA(String(result.minGPA));
        if (result.description) setDescription(result.description);
        if (result.summary) setSummary(result.summary);
        if (Array.isArray(result.requiredSkills) && result.requiredSkills.length > 0) {
          setRequiredSkills(result.requiredSkills);
        }
        if (Array.isArray(result.requiredDepartments) && result.requiredDepartments.length > 0) {
          setRequiredDepartments(result.requiredDepartments);
        }
        setAiMessage('Form alanları başarıyla dolduruldu! Lütfen kontrol edin.');
      } else {
        setAiMessage('Analiz sonucunda geçerli veri üretilemedi.');
      }
    } catch (err: any) {
      setAiMessage(`Hata oluştu: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleAiImprove = async () => {
    if (!description.trim()) {
      setAiMessage('Açıklama alanı boş olduğu için iyileştirme yapılamaz.');
      return;
    }
    setIsParsing(true);
    setAiMessage('Açıklama metni yapay zeka ile iyileştiriliyor...');
    try {
      const result = await callAssistantApi('improveDescription', { description });
      if (result) {
        setDescription(result);
        setAiMessage('Açıklama başarıyla iyileştirildi!');
      }
    } catch (err: any) {
      setAiMessage(`İyileştirme hatası: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleAiTags = async () => {
    if (!title?.trim() && !description?.trim()) {
      setAiMessage('Etiket üretilebilmesi için Başlık veya Açıklama girilmelidir.');
      return;
    }
    setIsParsing(true);
    setAiMessage('Yapay zeka etiketleri/becerileri analiz ediyor...');
    try {
      const result = await callAssistantApi('generateTags', { title, description });
      if (Array.isArray(result) && result.length > 0) {
        setRequiredSkills(prev => Array.from(new Set([...prev, ...result])));
        setAiMessage(`Etiketler başarıyla oluşturuldu ve eklendi: ${result.join(', ')}`);
      } else {
        setAiMessage('Yeni bir etiket üretilemedi.');
      }
    } catch (err: any) {
      setAiMessage(`Etiket oluşturma hatası: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleAddCustomTag = (tag: string) => {
    const val = tag.trim().toLowerCase();
    if (val && !requiredSkills.includes(val)) {
      setRequiredSkills(prev => [...prev, val]);
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setRequiredSkills(prev => prev.filter(s => s !== skill));
  };

  const handleAiAnalyze = async () => {
    setIsParsing(true);
    setAiMessage('Fırsat ilanı kalitesi denetleniyor...');
    try {
      const currentOpp = {
        title,
        company,
        category,
        source,
        deadline,
        location,
        minGPA: Number(minGPA) || 0,
        description,
        requiredSkills,
        requiredDocuments,
        originalUrl,
        organization,
        summary,
        isOnline,
        requiredDepartments,
      };
      const result = await callAssistantApi('detectMissingFields', { opportunity: currentOpp });
      if (result) {
        setAiAnalysisResult(result);
        setAiMessage('Kalite analizi tamamlandı! Eksiklikler aşağıda listelendi.');
      } else {
        setAiMessage('Kalite analizi başarısız oldu.');
      }
    } catch (err: any) {
      setAiMessage(`Analiz hatası: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSubmitAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!title || !company) return;

    onAddOpportunity({
      id: `opp-${Date.now()}`,
      title,
      company,
      organization: organization || company,
      category,
      opportunityType: opportunityType as any,
      source,
      deadline,
      isOnline,
      location,
      description,
      summary: summary || description.slice(0, 120),
      originalUrl: originalUrl || 'https://example.com/apply',
      requiredDepartments: requiredDepartments.length > 0 ? requiredDepartments : ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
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
    setOrganization('');
    setOriginalUrl('');
    setSummary('');
    setOpportunityType('Internship');
    setDescription('');
    setDeadline('2026-08-30');
    setAiAnalysisResult(null);
    setAddSuccessMessage('Fırsat başarıyla havuza eklenmiştir!');
    setTimeout(() => setAddSuccessMessage(null), 4000);
    setActiveTab('opportunities');
    void loadStats();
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
          <a href="#" className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <RadarBrandIcon className="h-10 w-10" />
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
                  
                  <div className="flex flex-col gap-6">
                    {/* AI OPPORTUNITY ASSISTANT */}
                    <section className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                      <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                        <BrainCircuit className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                        <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)]">AI Fırsat Asistanı</h3>
                      </div>
                      
                      <p className="text-[11px] leading-relaxed text-[var(--lb-muted)] font-semibold">
                        Asistanın ilanı analiz edip otomatik doldurması için Link (Orijinal URL), Başlık veya Açıklama metni girin.
                      </p>

                      <div className="space-y-3.5 text-xs font-semibold">
                        <div>
                          <label className="block font-extrabold text-[var(--lb-ink)] mb-1">İlan Linki (URL)</label>
                          <input
                            type="text"
                            value={originalUrl}
                            onChange={(e) => setOriginalUrl(e.target.value)}
                            className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface-tint)]/20 rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                            placeholder="https://example.com/ilan-detayi"
                          />
                        </div>

                        <div>
                          <label className="block font-extrabold text-[var(--lb-ink)] mb-1">İlan Başlığı</label>
                          <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface-tint)]/20 rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                            placeholder="Fırsat başlığı..."
                          />
                        </div>

                        <div>
                          <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Duyuru / Ham Metin / Açıklama</label>
                          <textarea
                            rows={4}
                            value={rawText}
                            onChange={(e) => setRawText(e.target.value)}
                            className="w-full p-3 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface-tint)]/20 rounded-[12px] text-xs text-[var(--lb-ink)] focus:outline-none focus:border-[var(--lb-emerald)] focus:ring-1 focus:ring-[var(--lb-input-focus-ring)] font-semibold"
                            placeholder="İlan hakkında ham açıklama metni veya duyuru..."
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={handleAiFill}
                          disabled={isParsing}
                          className="lb-btn lb-btn-primary flex items-center justify-center gap-2 !py-2.5 disabled:opacity-50 font-bold"
                        >
                          <Sparkles className="h-4 w-4" />
                          {isParsing ? 'Yapay Zeka Analiz Ediyor...' : 'AI ile Doldur'}
                        </button>

                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={handleAiImprove}
                            disabled={isParsing || !description.trim()}
                            className="lb-btn lb-btn-outline flex items-center justify-center gap-1.5 !py-2 text-[10px] font-extrabold disabled:opacity-50"
                            title="Açıklamayı Yapay Zeka ile Akıcı Hale Getir"
                          >
                            <FileText className="h-3 w-3" />
                            AI İyileştir
                          </button>

                          <button
                            type="button"
                            onClick={handleAiTags}
                            disabled={isParsing || (!title.trim() && !description.trim())}
                            className="lb-btn lb-btn-outline flex items-center justify-center gap-1.5 !py-2 text-[10px] font-extrabold disabled:opacity-50"
                            title="Teknolojik Beceri / Etiket Üret"
                          >
                            <Tag className="h-3 w-3" />
                            AI Etiket
                          </button>

                          <button
                            type="button"
                            onClick={handleAiAnalyze}
                            disabled={isParsing}
                            className="lb-btn lb-btn-outline flex items-center justify-center gap-1.5 !py-2 text-[10px] font-extrabold disabled:opacity-50"
                            title="Eksik Alanları ve İlan Kalitesini Denetle"
                          >
                            <Search className="h-3 w-3" />
                            AI Analiz
                          </button>
                        </div>
                      </div>

                      <div className="p-3 bg-[var(--lb-surface-tint)] border border-[var(--lb-stroke)] rounded-[12px] text-[11px] text-[var(--lb-ink-soft)] font-semibold leading-relaxed">
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--lb-muted)] block mb-1">Asistan Log / Durum</span>
                        {aiMessage}
                      </div>

                      {aiAnalysisResult && (
                        <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-[12px] text-[11px] text-amber-900 font-semibold leading-relaxed animate-fade-in">
                          <span className="font-mono text-[9px] uppercase tracking-wider text-amber-700 block mb-1">AI Kalite & Eksik Alan Analizi</span>
                          <p className="mb-2">{aiAnalysisResult.explanation}</p>
                          {aiAnalysisResult.missingFields.length > 0 ? (
                            <div>
                              <span className="text-[10px] font-extrabold block text-amber-800">Eksik/Geliştirilmesi Gereken Alanlar:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {aiAnalysisResult.missingFields.map(field => (
                                  <span key={field} className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-mono font-bold">
                                    {field}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[10px] font-extrabold text-emerald-700 block">✓ Tebrikler, tüm zorunlu ve tavsiye edilen alanlar eksiksiz dolduruldu.</span>
                          )}
                        </div>
                      )}
                    </section>

                    {/* AI ANALİZ PANELİ (GERÇEK ZAMANLI) */}
                    <section className="lb-card p-5 shadow-sm bg-[var(--lb-surface)] flex flex-col gap-4">
                      <div className="flex items-center gap-2 border-b border-[var(--lb-stroke)] pb-3">
                        <Activity className="h-4.5 w-4.5 text-[var(--lb-emerald)]" />
                        <h3 className="display-font text-sm font-extrabold text-[var(--lb-ink)] font-mono uppercase tracking-wider">AI Analiz Paneli</h3>
                        <span className="ml-auto text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 font-mono animate-pulse">GERÇEK ZAMANLI</span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-3 text-xs font-semibold">
                        
                        {/* Kategori */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-1">
                          <span className="text-[10px] text-[var(--lb-muted)] font-bold">Fırsat Kategorisi</span>
                          <span className="text-sm font-extrabold text-[var(--lb-ink)] uppercase tracking-wide">
                            {category || 'Seçilmedi'}
                          </span>
                        </div>

                        {/* Fırsat Tipi */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-1">
                          <span className="text-[10px] text-[var(--lb-muted)] font-bold">Fırsat Tipi (Type)</span>
                          <span className="text-sm font-extrabold text-[var(--lb-ink)] uppercase tracking-wide">
                            {opportunityType || 'Belirtilmedi'}
                          </span>
                        </div>

                        {/* Etiket Sayısı */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-1">
                          <span className="text-[10px] text-[var(--lb-muted)] font-bold">Toplam Etiket Sayısı</span>
                          <span className="text-sm font-extrabold text-[var(--lb-ink)] font-mono">
                            {requiredSkills.length} Adet
                          </span>
                        </div>

                        {/* Güven Skoru */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-2 sm:col-span-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-[var(--lb-muted)] font-bold">Tahmini Güven Skoru</span>
                            <span className={`font-mono font-extrabold text-sm ${
                              realTimeAnalysis.confidenceScore >= 90 ? 'text-emerald-600' :
                              realTimeAnalysis.confidenceScore >= 70 ? 'text-amber-600' : 'text-red-500'
                            }`}>
                              %{realTimeAnalysis.confidenceScore}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[var(--lb-stroke-strong)]/30 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                realTimeAnalysis.confidenceScore >= 90 ? 'bg-emerald-500' :
                                realTimeAnalysis.confidenceScore >= 70 ? 'bg-amber-400' : 'bg-red-400'
                              }`}
                              style={{ width: `${realTimeAnalysis.confidenceScore}%` }}
                            />
                          </div>
                        </div>

                        {/* Duplicate Riski */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-1 sm:col-span-3">
                          <span className="text-[10px] text-[var(--lb-muted)] font-bold">Mükerrer İlan (Duplicate) Riski</span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`inline-block h-2 w-2 rounded-full ${
                              duplicateRisk.score >= 0.85 ? 'bg-red-500 animate-ping' :
                              duplicateRisk.score >= 0.4 ? 'bg-amber-400' : 'bg-emerald-500'
                            }`} />
                            <span className="font-extrabold text-[var(--lb-ink)] text-[11px] leading-relaxed">
                              {duplicateRisk.level}
                            </span>
                          </div>
                        </div>

                        {/* AI Match Hazırlığı */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-2 sm:col-span-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-[var(--lb-muted)] font-bold">AI Match Hazırlığı</span>
                            <span className="font-mono font-extrabold text-[11px] text-[var(--lb-ink-soft)]">
                              %{aiMatchReadiness.pct} Hazır
                            </span>
                          </div>
                          <span className="text-[11px] font-extrabold text-[var(--lb-ink)]">
                            {aiMatchReadiness.status}
                          </span>
                          
                          <div className="grid grid-cols-2 gap-2 mt-1.5 text-[10px] font-bold text-[var(--lb-muted)]">
                            <div className="flex items-center gap-1.5">
                              <span className={aiMatchReadiness.checks.skills ? 'text-emerald-600' : 'text-red-400'}>
                                {aiMatchReadiness.checks.skills ? '✓' : '✗'}
                              </span>
                              <span>Beceriler / Etiketler</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className={aiMatchReadiness.checks.gpa ? 'text-emerald-600' : 'text-red-400'}>
                                {aiMatchReadiness.checks.gpa ? '✓' : '✗'}
                              </span>
                              <span>GPA Sınırı</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className={aiMatchReadiness.checks.departments ? 'text-emerald-600' : 'text-red-400'}>
                                {aiMatchReadiness.checks.departments ? '✓' : '✗'}
                              </span>
                              <span>Bölüm Kriteri</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className={aiMatchReadiness.checks.description ? 'text-emerald-600' : 'text-red-400'}>
                                {aiMatchReadiness.checks.description ? '✓' : '✗'}
                              </span>
                              <span>Açıklama Detayı</span>
                            </div>
                          </div>
                        </div>

                        {/* Eksik Alanlar */}
                        <div className="p-3 border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/10 rounded-[12px] flex flex-col gap-1 sm:col-span-3">
                          <span className="text-[10px] text-[var(--lb-muted)] font-bold">Eksik Kriterler</span>
                          {realTimeAnalysis.missingFields.length > 0 ? (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {realTimeAnalysis.missingFields.map(field => (
                                <span key={field} className="px-2 py-0.5 rounded bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold">
                                  {field}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] font-extrabold text-emerald-600 mt-1">
                              ✓ Harika! Hiçbir eksik alan bulunmuyor, ilan yayına hazır.
                            </span>
                          )}
                        </div>

                      </div>
                    </section>
                  </div>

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
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Organizasyon / Organizatör</label>
                        <input
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                          placeholder="Örn: TÜBİTAK, YGA vb."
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
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Çalışma Modu / Konum Tipi</label>
                        <select
                          value={isOnline ? 'online' : 'physical'}
                          onChange={(e) => setIsOnline(e.target.value === 'online')}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-extrabold"
                        >
                          <option value="online">Uzaktan (Online)</option>
                          <option value="physical">Yerinde (Fiziksel)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Fırsat Tipi (Opportunity Type)</label>
                        <select
                          value={opportunityType}
                          onChange={(e) => setOpportunityType(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-extrabold"
                        >
                          <option value="Internship">Internship</option>
                          <option value="Scholarship">Scholarship</option>
                          <option value="Job">Job</option>
                          <option value="Event">Event</option>
                          <option value="Hackathon">Hackathon</option>
                          <option value="Competition">Competition</option>
                          <option value="Training">Training</option>
                          <option value="Conference">Conference</option>
                          <option value="Volunteer">Volunteer</option>
                          <option value="Research">Research</option>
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
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Orijinal İlan Linki</label>
                        <input
                          type="text"
                          value={originalUrl}
                          onChange={(e) => setOriginalUrl(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                          placeholder="https://..."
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
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Lokasyon (Konum)</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Min GNO (Eligibility)</label>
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
                        <label className="block font-extrabold text-[var(--lb-ink)] mb-1">Katılım Şartı / Uygun Bölümler</label>
                        <input
                          type="text"
                          value={requiredDepartments.join(', ')}
                          onChange={(e) => setRequiredDepartments(e.target.value.split(',').map(s => s.trim()))}
                          className="w-full px-3 py-2 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                          placeholder="Bölümleri virgülle ayırın..."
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
                      <label className="block font-extrabold text-[var(--lb-ink)] text-xs mb-1">Açıklama</label>
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-3 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        placeholder="İlan açıklamaları..."
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold text-[var(--lb-ink)] text-xs mb-1">Fırsat Özeti (Summary)</label>
                      <textarea
                        rows={2}
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        className="w-full p-3 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[10px] text-xs text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                        placeholder="Öğrencilere yönelik samimi ve motive edici 2 cümlelik özet..."
                      />
                    </div>

                    <div className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)]/45 p-3.5 flex flex-col gap-3">
                      <div>
                        <p className="text-[10px] font-extrabold text-[var(--lb-ink)] uppercase tracking-wider mb-2 font-mono">Teknolojik Beceriler / Etiketler</p>
                        
                        {/* Seçili Beceriler (Düzenlenebilir) */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {requiredSkills.length > 0 ? (
                            requiredSkills.map((skill) => (
                              <span
                                key={skill}
                                className="inline-flex items-center gap-1 rounded-full bg-[var(--lb-emerald)] px-2.5 py-0.5 text-[10px] font-extrabold text-white"
                              >
                                {skill}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSkill(skill)}
                                  className="hover:bg-black/20 rounded-full h-3 w-3 flex items-center justify-center font-bold text-[8px] transition-colors"
                                  title="Etiketi Kaldır"
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-[var(--lb-muted)] font-medium italic">Henüz etiket eklenmedi.</span>
                          )}
                        </div>

                        {/* Manuel Etiket Ekleme Girdisi */}
                        <div className="flex gap-1.5 max-w-xs mb-2">
                          <input
                            type="text"
                            value={customTagInput}
                            onChange={(e) => setCustomTagInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomTag(customTagInput);
                                setCustomTagInput('');
                              }
                            }}
                            placeholder="Yeni etiket yazın..."
                            className="flex-1 px-2.5 py-1 border border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] rounded-[8px] text-[10px] text-[var(--lb-ink)] outline-none focus:border-[var(--lb-emerald)] font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              handleAddCustomTag(customTagInput);
                              setCustomTagInput('');
                            }}
                            className="px-3 py-1 bg-[var(--lb-surface)] border border-[var(--lb-stroke-strong)] hover:bg-[var(--lb-stroke)] text-[var(--lb-ink)] font-bold text-[10px] rounded-[8px] transition-all"
                          >
                            + Ekle
                          </button>
                        </div>
                      </div>

                      {/* Popüler Öneriler */}
                      <div className="border-t border-[var(--lb-stroke)] pt-2.5">
                        <span className="text-[9px] uppercase tracking-wider text-[var(--lb-muted)] font-extrabold font-mono block mb-1.5">Popüler Öneriler</span>
                        <div className="flex flex-wrap gap-1">
                          {skillPool.map((skill) => {
                            const isSelected = requiredSkills.includes(skill.id);
                            return (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => {
                                  if (isSelected) {
                                    handleRemoveSkill(skill.id);
                                  } else {
                                    handleAddCustomTag(skill.id);
                                  }
                                }}
                                className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold transition-all border ${
                                  isSelected
                                    ? 'bg-[var(--lb-emerald)]/10 text-[var(--lb-emerald)] border-[var(--lb-emerald)]'
                                    : 'border-[var(--lb-stroke-strong)] bg-[var(--lb-surface)] text-[var(--lb-ink-soft)] hover:bg-[var(--lb-stroke)]'
                                }`}
                              >
                                {isSelected ? `✓ ${skill.name}` : `+ ${skill.name}`}
                              </button>
                            );
                          })}
                        </div>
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
