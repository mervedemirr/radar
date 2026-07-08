import { useDeferredValue, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { ApplicationTracking, Opportunity, StudentProfile } from '../types';
import { AGENT_SNAPSHOTS, PLATFORM_SOURCES } from '../data/platform';
import { CAREER_PRESETS, SKILL_CATEGORIES } from '../data/opportunities';
import {
  calculateCareerImpactScore,
  calculateMatchScore,
  calculatePriorityScore,
  calculateRisk,
  getDaysRemaining,
  getMissingDocuments,
  getMissingSkills,
} from '../utils/scoring';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookCheck,
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCheck,
  ChevronRight,
  Database,
  ExternalLink,
  FileCheck2,
  Heart,
  LayoutDashboard,
  LogOut,
  Radar,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wrench,
} from 'lucide-react';

interface StudentDashboardProps {
  student: StudentProfile;
  opportunities: Opportunity[];
  applications: ApplicationTracking[];
  onToggleSaveOpportunity: (oppId: string) => void;
  onUpdateAppStatus: (oppId: string, status: 'applied' | 'preparing' | 'saved') => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

type DashboardTab = 'overview' | 'pipeline' | 'skill_gap' | 'assistant';

const tabLabels: Record<DashboardTab, string> = {
  overview: 'Komuta',
  pipeline: 'Pipeline',
  skill_gap: 'Yetkinlik',
  assistant: 'Asistan',
};

const reveal = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: 'easeOut' as const },
};

export default function StudentDashboard({
  student,
  opportunities,
  applications,
  onToggleSaveOpportunity,
  onUpdateAppStatus,
  onViewOpportunity,
  onLogout,
  onOpenAdmin,
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [pipelineQuery, setPipelineQuery] = useState('');
  const deferredPipelineQuery = useDeferredValue(pipelineQuery);
  const [assistantDraft, setAssistantDraft] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'assistant'; text: string }[]>([
    {
      sender: 'assistant',
      text: `${student.name}, bugunun queue sirasi hazir. Once kritik deadline'lari, sonra belge aciklarini, en sonda skill gap alanlarini kapat.`,
    },
  ]);

  const profileCompleteness = useMemo(() => {
    let score = 0;
    if (student.name) score += 15;
    if (student.university) score += 10;
    if (student.department) score += 10;
    if (student.gpa > 0) score += 15;
    if (student.skills.length >= 4) score += 20;
    score += Math.round((Object.values(student.documents).filter(Boolean).length / 5) * 30);
    return Math.min(100, score);
  }, [student]);

  const enrichedOpportunities = useMemo(() => {
    return opportunities
      .map((opportunity) => {
        const matchScore = calculateMatchScore(student, opportunity);
        const careerImpactScore = calculateCareerImpactScore(student, opportunity);
        const priorityScore = calculatePriorityScore(matchScore, careerImpactScore, opportunity.deadline);
        const risk = calculateRisk(opportunity.deadline);
        const application = applications.find((item) => item.opportunityId === opportunity.id);

        return {
          ...opportunity,
          matchScore,
          careerImpactScore,
          priorityScore,
          risk,
          daysLeft: getDaysRemaining(opportunity.deadline),
          missingDocuments: getMissingDocuments(student, opportunity),
          missingSkills: getMissingSkills(student, opportunity),
          status: application?.status ?? null,
        };
      })
      .filter((opportunity) => opportunity.daysLeft >= -10)
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [applications, opportunities, student]);

  const topRecommendations = enrichedOpportunities.slice(0, 5);
  const trackedOpportunities = enrichedOpportunities.filter((opportunity) => opportunity.status);
  const urgentOpportunities = enrichedOpportunities.filter(
    (opportunity) => opportunity.daysLeft >= 0 && opportunity.daysLeft <= 7,
  );
  const documentsReady = Object.values(student.documents).filter(Boolean).length;
  const totalDocuments = Object.values(student.documents).length;
  const savedCount = trackedOpportunities.filter((opportunity) => opportunity.status === 'saved').length;
  const preparingCount = trackedOpportunities.filter((opportunity) => opportunity.status === 'preparing').length;
  const appliedCount = trackedOpportunities.filter((opportunity) => opportunity.status === 'applied').length;
  const currentPreset = CAREER_PRESETS.find((preset) => preset.id === student.careerGoal);

  const nextAction = useMemo(() => {
    const criticalOpportunity = urgentOpportunities[0];
    if (criticalOpportunity) {
      return {
        title: `${criticalOpportunity.title} icin zaman daraliyor`,
        body: `${criticalOpportunity.daysLeft} gun kaldi. Ilk hamle eksik belgeyi kapatmak ve ilanı pipeline'a tasimak.`,
      };
    }

    if (documentsReady < totalDocuments) {
      return {
        title: 'Belge seti eksik',
        body: `Hazirlik seviyen ${documentsReady}/${totalDocuments}. Transkript veya portfolyo acigi seni gereksiz yere geri itiyor.`,
      };
    }

    return {
      title: 'Skill gap kapatma zamani',
      body: 'Deadline baskisi sakin. Simdi hedef rolune en cok etki eden skill aciklarini kapatmak daha dogru.',
    };
  }, [documentsReady, totalDocuments, urgentOpportunities]);

  const radarModel = useMemo(() => {
    const categoryIds = ['technical', 'datascience', 'ai', 'softskills', 'career'];
    const labels = ['Teknik', 'Veri', 'AI', 'Soft', 'Kariyer'];
    const preset = CAREER_PRESETS.find((item) => item.id === student.careerGoal);
    const maxRadius = 74;
    const center = 100;
    const angles = [0, 72, 144, 216, 288];

    const getScore = (categoryId: string, sourceSkills: string[]) => {
      const category = SKILL_CATEGORIES.find((item) => item.id === categoryId);
      if (!category) return 0;
      const categorySkills = category.skills.map((item) => item.id);
      const matches = sourceSkills.filter((skill) => categorySkills.includes(skill)).length;
      return Math.min(100, Math.round((matches / Math.max(1, Math.min(categorySkills.length, 4))) * 100));
    };

    const userScores = categoryIds.map((categoryId) => getScore(categoryId, student.skills));
    const targetScores = categoryIds.map((categoryId) => getScore(categoryId, preset?.coreSkills ?? []));

    const getPoint = (angle: number, score: number) => {
      const radians = ((angle - 90) * Math.PI) / 180;
      const radius = (score / 100) * maxRadius;
      return {
        x: center + radius * Math.cos(radians),
        y: center + radius * Math.sin(radians),
      };
    };

    const userPoints = angles.map((angle, index) => getPoint(angle, userScores[index]));
    const targetPoints = angles.map((angle, index) => getPoint(angle, targetScores[index]));

    return {
      labels,
      userScores,
      targetScores,
      userPoints: userPoints.map((point) => `${point.x},${point.y}`).join(' '),
      targetPoints: targetPoints.map((point) => `${point.x},${point.y}`).join(' '),
    };
  }, [student]);

  const gapSummary = useMemo(() => {
    if (!currentPreset) return [];
    return currentPreset.coreSkills.filter((skill) => !student.skills.includes(skill)).slice(0, 6);
  }, [currentPreset, student]);

  const filteredTrackedOpportunities = useMemo(() => {
    const normalizedQuery = deferredPipelineQuery.trim().toLowerCase();
    if (!normalizedQuery) return trackedOpportunities;

    return trackedOpportunities.filter((opportunity) =>
      `${opportunity.title} ${opportunity.company}`.toLowerCase().includes(normalizedQuery),
    );
  }, [deferredPipelineQuery, trackedOpportunities]);

  const quickPrompts = [
    "GNO'm artarsa hangi ilanlar acilir?",
    'En kritik belge acigim hangisi?',
    'Hedef role gore hangi skill oncelikli?',
  ];

  const summaryCards = [
    { label: 'Toplam eslesme', value: `${enrichedOpportunities.length}`, icon: Target },
    { label: 'Kritik deadline', value: `${urgentOpportunities.length}`, icon: AlertTriangle },
    { label: 'Takipteki ilan', value: `${trackedOpportunities.length}`, icon: Heart },
    { label: 'Belge hazirligi', value: `${documentsReady}/${totalDocuments}`, icon: FileCheck2 },
  ];

  const getRiskStyle = (level: string) => {
    if (level === 'Kritik') return 'status-critical';
    if (level === 'Yuksek' || level === 'Yüksek') return 'status-warning';
    if (level === 'Orta') return 'status-info';
    return 'status-safe';
  };

  const getSourceStyle = (status: string) => {
    if (status === 'healthy') return 'status-safe';
    if (status === 'degraded') return 'status-warning';
    return 'status-critical';
  };

  const handleSubmitQuery = (presetText?: string) => {
    const currentText = (presetText ?? assistantDraft).trim();
    if (!currentText) return;

    setChatMessages((messages) => [...messages, { sender: 'user', text: currentText }]);
    setAssistantDraft('');

    let response = 'Radar verilerini taradim. ';
    const lower = currentText.toLowerCase();

    if (lower.includes('gno')) {
      response += `GNO seviyen ${student.gpa}. 3.00 uzeri barajli ilanlar icin gorunurlugun gucleniyor, 3.50 ustu ise burs havuzunu genisletir.`;
    } else if (lower.includes('belge')) {
      response += `Belge hazirlik seviyen ${documentsReady}/${totalDocuments}. En buyuk fren transkript ve portfolyo acigi.`;
    } else if (lower.includes('skill') || lower.includes('rol') || lower.includes('kariyer')) {
      response += `${student.careerGoal} hedefi icin oncelikli aciklar: ${
        gapSummary.length > 0 ? gapSummary.join(', ') : 'cekirdek skill acigi gorunmuyor'
      }.`;
    } else {
      response += 'Priority queue siralamasi deadline, etki ve uygunluk kombinasyonuyla kuruldu. Istersen belli bir ilan grubunu ayristirayim.';
    }

    window.setTimeout(() => {
      setChatMessages((messages) => [...messages, { sender: 'assistant', text: response }]);
    }, 320);
  };

  const renderOverview = () => (
    <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
      <div className="space-y-6">
        <section className="surface-panel-strong rounded-[2rem] p-6 sm:p-7">
          <div className="grid gap-5 lg:grid-cols-[1.02fr_0.98fr]">
            <div className="space-y-5">
              <span className="eyebrow">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Ogrenci komuta merkezi
              </span>
              <div>
                <h2 className="display-font text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Hos geldin, {student.name}.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--radar-muted-strong)]">
                  {student.university} · {student.department} · {student.year}. sinif · hedef {student.careerGoal}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-[rgba(61,220,145,0.18)] bg-[rgba(61,220,145,0.08)] p-5">
                <p className="kicker text-[var(--radar-accent)]">Bugunun hamlesi</p>
                <h3 className="mt-2 text-2xl font-extrabold text-white">{nextAction.title}</h3>
                <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--radar-muted-strong)]">{nextAction.body}</p>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="surface-dark rounded-[1.6rem] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="kicker text-[var(--radar-muted-strong)]">Profil seviyesi</p>
                    <p className="mt-2 text-3xl font-extrabold text-white">%{profileCompleteness}</p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-[var(--radar-accent)]" />
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-[linear-gradient(90deg,#41d6c3,#22b6ab)]" style={{ width: `${profileCompleteness}%` }} />
                </div>
                <button type="button" onClick={() => setActiveTab('skill_gap')} className="button-secondary mt-5 w-full px-4 py-2 text-xs">
                  Skill gap ekranini ac
                </button>
              </div>

              <div className="surface-panel rounded-[1.6rem] p-5">
                <p className="kicker">Hazirlik durumu</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-2xl font-extrabold text-white">{documentsReady}/5</p>
                    <p className="mt-1 text-sm text-[var(--radar-muted)]">Belge hazir</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-white">{urgentOpportunities.length}</p>
                    <p className="mt-1 text-sm text-[var(--radar-muted)]">Kisa vadeli firsat</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((item) => (
              <div key={item.label} className="surface-panel rounded-[1.35rem] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--radar-muted)]">{item.label}</p>
                  <item.icon className="h-4 w-4 text-[var(--radar-accent)]" />
                </div>
                <p className="mt-4 text-3xl font-extrabold tracking-tight text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="display-font text-2xl font-bold tracking-tight text-white">Oncelik kuyrugu</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">
                Risk, uygunluk ve kariyer etkisine gore bugun acman gereken firsatlar.
              </p>
            </div>
            <button type="button" onClick={() => setActiveTab('pipeline')} className="button-secondary px-4 py-2 text-xs">
              Pipeline'a gec
            </button>
          </div>

          <div className="mt-5 grid gap-4">
            {topRecommendations.map((opportunity, index) => (
              <article key={opportunity.id} className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[0.9fr_0.6fr_0.5fr]">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="meta-pill">#{index + 1}</span>
                      <span className={`status-pill ${getRiskStyle(opportunity.risk.level)}`}>{opportunity.risk.level}</span>
                      <span className="status-pill status-info">%{opportunity.matchScore} match</span>
                    </div>
                    <div>
                      <h4 className="text-xl font-extrabold text-white">{opportunity.title}</h4>
                      <p className="mt-2 text-sm font-semibold text-[var(--radar-muted)]">{opportunity.company}</p>
                    </div>
                    <p className="max-w-[65ch] text-sm leading-7 text-[var(--radar-muted-strong)]">{opportunity.description}</p>
                  </div>

                  <div className="rounded-[1.4rem] border border-white/8 bg-[#0a1526] p-4">
                    <p className="kicker">Hizli durum</p>
                    <div className="mt-4 space-y-3 text-sm text-[var(--radar-muted-strong)]">
                      <div className="flex items-center justify-between gap-3">
                        <span>Deadline</span>
                        <span className="font-bold text-white">{opportunity.daysLeft} gun</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>Impact</span>
                        <span className="font-bold text-white">{Math.round(opportunity.careerImpactScore)}/100</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>Eksik belge</span>
                        <span className="font-bold text-white">{opportunity.missingDocuments.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      {opportunity.requiredSkills.slice(0, 4).map((skill) => (
                        <span key={skill} className="meta-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-col gap-2">
                      <button type="button" onClick={() => onToggleSaveOpportunity(opportunity.id)} className="button-secondary px-4 py-2 text-xs">
                        {opportunity.status ? 'Takipten cikar' : 'Takibe al'}
                      </button>
                      <button type="button" onClick={() => onViewOpportunity(opportunity)} className="button-primary px-4 py-2 text-xs">
                        Detayi ac
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex items-center gap-2">
            <Radar className="h-4 w-4 text-[var(--radar-accent)]" />
            <h3 className="text-lg font-extrabold text-white">Dosya ve hazirlik</h3>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              ['CV', student.documents.cv],
              ['Transkript', student.documents.transcript],
              ['Portfolyo', student.documents.portfolio],
              ['LinkedIn', student.documents.linkedin],
              ['GitHub', student.documents.github],
            ].map(([label, active]) => (
              <div key={label} className="flex items-center justify-between rounded-[1.25rem] border border-white/8 bg-white/4 px-4 py-3">
                <span className="text-sm font-bold text-white">{label}</span>
                <span className={`status-pill ${active ? 'status-safe' : 'status-warning'}`}>{active ? 'Hazir' : 'Eksik'}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--radar-accent)]" />
            <h3 className="text-lg font-extrabold text-white">Agent watchtower</h3>
          </div>
          <div className="mt-5 space-y-3">
            {AGENT_SNAPSHOTS.map((agent) => (
              <div key={agent.id} className="rounded-[1.25rem] border border-white/8 bg-white/4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-white">{agent.name}</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{agent.purpose}</p>
                  </div>
                  <span className={`status-pill ${agent.status === 'healthy' ? 'status-safe' : 'status-warning'}`}>{agent.status}</span>
                </div>
                <p className="mt-3 text-xs text-[var(--radar-muted)]">
                  Son calisma: {agent.lastRun} · Sonraki: {agent.nextRun}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--radar-accent)]" />
              <h3 className="text-lg font-extrabold text-white">Source health</h3>
            </div>
            <button type="button" onClick={onOpenAdmin} className="button-secondary px-3 py-2 text-xs">
              Registry ac
            </button>
          </div>
          <div className="mt-5 space-y-3">
            {PLATFORM_SOURCES.map((source) => (
              <div key={source.id} className="rounded-[1.25rem] border border-white/8 bg-white/4 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-white">{source.name}</p>
                    <p className="mt-1 text-xs text-[var(--radar-muted)]">{source.baseUrl}</p>
                  </div>
                  <span className={`status-pill ${getSourceStyle(source.status)}`}>{source.status}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[var(--radar-muted)]">
                  <span>Latency {source.latencyMs} ms</span>
                  <span>Today {source.recordsToday}</span>
                  <span>Cadence {source.cadence}</span>
                  <span>Next {source.nextSync}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderPipeline = () => {
    const columns: Array<{ key: 'saved' | 'preparing' | 'applied'; title: string; count: number; icon: typeof Heart }> = [
      { key: 'saved', title: 'Takibe alinanlar', count: savedCount, icon: Heart },
      { key: 'preparing', title: 'Hazirlananlar', count: preparingCount, icon: BrainCircuit },
      { key: 'applied', title: 'Basvurulanlar', count: appliedCount, icon: CheckCheck },
    ];

    return (
      <div className="space-y-5">
        <section className="surface-panel rounded-[2rem] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="display-font text-2xl font-bold tracking-tight text-white">Basvuru pipeline'i</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">
                Kaydet, hazirlan ve basvur akisini tek board uzerinden izle.
              </p>
            </div>

            <label className="relative block w-full max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--radar-muted)]" />
              <input
                value={pipelineQuery}
                onChange={(event) => setPipelineQuery(event.target.value)}
                placeholder="Sirket veya ilan ara"
                className="field-input pl-10"
              />
            </label>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-3">
          {columns.map((column) => {
            const items = filteredTrackedOpportunities.filter((item) => item.status === column.key);

            return (
              <section key={column.key} className="surface-panel rounded-[2rem] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/6 text-[var(--radar-accent)]">
                      <column.icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold text-white">{column.title}</h3>
                    <p className="mt-1 text-sm text-[var(--radar-muted)]">{column.count} ilan</p>
                  </div>
                  <span className="meta-pill">{column.count}</span>
                </div>

                <div className="mt-5 space-y-3">
                  {items.length === 0 && (
                    <div className="empty-state rounded-[1.3rem] p-4 text-sm leading-6 text-[var(--radar-muted)]">
                      Bu kolonda henuz ilan yok. Priority queue ekranindan firsatlari buraya tasiyabilirsin.
                    </div>
                  )}

                  {items.map((opportunity) => (
                    <article key={opportunity.id} className="rounded-[1.35rem] border border-white/8 bg-white/4 p-4">
                      <h4 className="text-base font-extrabold text-white">{opportunity.title}</h4>
                      <p className="mt-2 text-sm text-[var(--radar-muted)]">{opportunity.company}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={() => onUpdateAppStatus(opportunity.id, 'saved')} className="button-secondary px-3 py-2 text-[11px]">
                          Kaydedildi
                        </button>
                        <button type="button" onClick={() => onUpdateAppStatus(opportunity.id, 'preparing')} className="button-secondary px-3 py-2 text-[11px]">
                          Hazirlaniyor
                        </button>
                        <button type="button" onClick={() => onUpdateAppStatus(opportunity.id, 'applied')} className="button-primary px-3 py-2 text-[11px]">
                          Basvuruldu
                        </button>
                      </div>
                      <button type="button" onClick={() => onViewOpportunity(opportunity)} className="button-ghost mt-4 px-0 py-0 text-xs">
                        Ilan detayina git
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSkillGap = () => (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="surface-panel rounded-[2rem] p-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[var(--radar-accent)]" />
          <h3 className="text-lg font-extrabold text-white">Yetkinlik radari</h3>
        </div>

        <div className="mt-6 flex justify-center">
          <svg width="240" height="240" viewBox="0 0 200 200" className="overflow-visible">
            <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(142,162,190,0.16)" strokeDasharray="4 4" />
            <circle cx="100" cy="100" r="50" fill="none" stroke="rgba(142,162,190,0.12)" />
            <circle cx="100" cy="100" r="25" fill="none" stroke="rgba(142,162,190,0.1)" />
            {[0, 72, 144, 216, 288].map((angle, index) => {
              const radians = ((angle - 90) * Math.PI) / 180;
              const x = 100 + 74 * Math.cos(radians);
              const y = 100 + 74 * Math.sin(radians);
              return <line key={index} x1="100" y1="100" x2={x} y2={y} stroke="rgba(142,162,190,0.1)" />;
            })}

            <polygon points={radarModel.targetPoints} fill="rgba(83,197,141,0.12)" stroke="rgba(83,197,141,0.8)" strokeDasharray="4 4" />
            <polygon points={radarModel.userPoints} fill="rgba(61,220,145,0.2)" stroke="rgba(61,220,145,1)" strokeWidth="2.5" />
            <circle cx="100" cy="100" r="3" fill="rgba(237,244,255,0.9)" />

            {radarModel.labels.map((label, index) => {
              const angle = [0, 72, 144, 216, 288][index];
              const radians = ((angle - 90) * Math.PI) / 180;
              const x = 100 + 90 * Math.cos(radians);
              const y = 100 + 90 * Math.sin(radians);
              return (
                <text key={label} x={x} y={y} textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(185,200,219,1)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {radarModel.labels.map((label, index) => (
            <div key={label} className="rounded-[1.2rem] border border-white/8 bg-white/4 px-4 py-3">
              <p className="text-sm font-extrabold text-white">{label}</p>
              <p className="mt-2 text-xs text-[var(--radar-muted)]">
                Sen %{radarModel.userScores[index]} · Hedef %{radarModel.targetScores[index]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-6">
        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex items-center gap-2">
            <BookCheck className="h-4 w-4 text-[var(--radar-accent)]" />
            <h3 className="text-lg font-extrabold text-white">Skill gap ozeti</h3>
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--radar-muted-strong)]">
            {student.careerGoal} hedefin icin oncelikli aciklar bunlar. Ilk iki alan kapandiginda etki katsayin hizla yukselir.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {gapSummary.length > 0 ? (
              gapSummary.map((skill) => (
                <span key={skill} className="meta-pill">
                  {skill}
                </span>
              ))
            ) : (
              <span className="status-pill status-safe">Cekirdek skill acigi gorunmuyor</span>
            )}
          </div>
        </section>

        <section className="surface-panel rounded-[2rem] p-6">
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-[var(--radar-accent)]" />
            <h3 className="text-lg font-extrabold text-white">Ilanlardan gelen eksikler</h3>
          </div>
          <div className="mt-5 space-y-3">
            {topRecommendations.map((opportunity) => (
              <article key={opportunity.id} className="rounded-[1.3rem] border border-white/8 bg-white/4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-white">{opportunity.title}</p>
                    <p className="mt-1 text-xs text-[var(--radar-muted)]">{opportunity.company}</p>
                  </div>
                  <span className={`status-pill ${getRiskStyle(opportunity.risk.level)}`}>{opportunity.risk.level}</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="kicker">Eksik belgeler</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--radar-muted-strong)]">
                      {opportunity.missingDocuments.length > 0 ? opportunity.missingDocuments.join(', ') : 'Belge acigi yok'}
                    </p>
                  </div>
                  <div>
                    <p className="kicker">Eksik yetkinlikler</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--radar-muted-strong)]">
                      {opportunity.missingSkills.length > 0 ? opportunity.missingSkills.slice(0, 3).join(', ') : 'Skill acigi yok'}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderAssistant = () => (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="surface-panel rounded-[2rem] p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--radar-accent)]" />
          <h3 className="text-lg font-extrabold text-white">Hizli komutlar</h3>
        </div>
        <div className="mt-5 space-y-3">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSubmitQuery(prompt)}
              className="w-full rounded-[1.35rem] border border-white/8 bg-white/4 px-4 py-4 text-left text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/6"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[1.5rem] border border-white/8 bg-[#07111f] px-5 py-5">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--radar-accent)]" />
            <p className="text-sm font-extrabold text-white">AI mentor notu</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--radar-muted)]">
            Bu alan daha sonra gercek model cevaplariyla beslenebilir. Simdilik local karar motoru profil verisini yorumluyor.
          </p>
        </div>
      </section>

      <section className="surface-panel rounded-[2rem] p-6">
        <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-white">Karar destek asistani</h3>
            <p className="mt-1 text-sm text-[var(--radar-muted)]">Profil ve firsat verilerine gore hizli yorum uretir.</p>
          </div>
          <span className="status-pill status-info">Simule</span>
        </div>

        <div className="mt-5 space-y-3">
          {chatMessages.map((message, index) => (
            <div
              key={`${message.sender}-${index}`}
              className={`max-w-[85%] rounded-[1.4rem] px-4 py-3 text-sm leading-7 ${
                message.sender === 'user'
                  ? 'ml-auto bg-[var(--radar-accent)] text-[#041019]'
                  : 'border border-white/8 bg-white/4 text-[var(--radar-muted-strong)]'
              }`}
            >
              {message.text}
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-3">
          <input
            value={assistantDraft}
            onChange={(event) => setAssistantDraft(event.target.value)}
            placeholder="Hedefime gore neyi once kapatmaliyim?"
            className="field-input"
          />
          <button type="button" onClick={() => handleSubmitQuery()} className="button-primary h-12 w-12 shrink-0 rounded-full">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-40 border-b border-white/6 bg-[rgba(19,35,34,0.78)] backdrop-blur-xl">
        <div className="section-shell flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="surface-dark flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--radar-accent)]">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <p className="display-font text-base font-bold tracking-tight text-white">Ogrenci operasyon merkezi</p>
              <p className="text-xs font-semibold text-[var(--radar-muted)]">Priority queue, pipeline ve watchtower ayni ekranda</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onOpenAdmin} className="button-secondary px-4 py-2 text-xs">
              <Wrench className="h-4 w-4" />
              Kurucu paneli
            </button>
            <button type="button" onClick={onLogout} className="button-secondary px-4 py-2 text-xs">
              <LogOut className="h-4 w-4" />
              Cikis
            </button>
          </div>
        </div>
      </header>

      <main className="section-shell py-8">
        <motion.div {...reveal} className="mb-6 flex flex-wrap gap-3">
          {(Object.keys(tabLabels) as DashboardTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              data-active={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className="dashboard-tab"
            >
              {tabLabels[tab]}
            </button>
          ))}
        </motion.div>

        <motion.div {...reveal}>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'pipeline' && renderPipeline()}
          {activeTab === 'skill_gap' && renderSkillGap()}
          {activeTab === 'assistant' && renderAssistant()}
        </motion.div>

        <motion.section {...reveal} className="surface-panel mt-6 rounded-[2rem] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-white">Kurucu notu icin acik teknik alanlar</h3>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--radar-muted)]">
                API registry, sync log ve agent alert katmanlari admin panelinde kalmali. Ogrenci tarafinda yalnizca sonuc, risk ve bir sonraki aksiyon gorunmeli.
              </p>
            </div>
            <a
              href="https://supabase.com/docs/guides/getting-started/quickstarts/reactjs"
              target="_blank"
              rel="noreferrer"
              className="button-primary px-4 py-2 text-xs"
            >
              Supabase dokumanini ac
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
