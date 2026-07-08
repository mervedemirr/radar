import { useMemo, useState, type FormEvent } from 'react';
import type { Opportunity, OpportunityCategory } from '../types';
import { AGENT_SNAPSHOTS, PLATFORM_SOURCES } from '../data/platform';
import { SKILL_CATEGORIES } from '../data/opportunities';
import {
  Activity,
  BrainCircuit,
  Cpu,
  Database,
  PlusCircle,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

interface AdminPanelProps {
  opportunities: Opportunity[];
  onAddOpportunity: (opp: Opportunity) => void;
  onDeleteOpportunity: (oppId: string) => void;
  onClose: () => void;
}

type AdminTab = 'sources' | 'ai_parse' | 'add' | 'list';

export default function AdminPanel({ opportunities, onAddOpportunity, onDeleteOpportunity, onClose }: AdminPanelProps) {
  const [adminTab, setAdminTab] = useState<AdminTab>('sources');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('staj');
  const [source, setSource] = useState('Kariyer Ofisi');
  const [deadline, setDeadline] = useState('2026-06-25');
  const [location, setLocation] = useState('Uzaktan / Online');
  const [description, setDescription] = useState('');
  const [minGPA, setMinGPA] = useState('2.5');
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['python', 'sql']);
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>(['cv', 'transcript']);
  const [difficulty, setDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Orta');
  const [careerImpact, setCareerImpact] = useState(8);
  const [rawText, setRawText] = useState(
    'AKBANK GENCLIK AKADEMISI veri analizi staj programi. Adaylarda asgari 2.50 GNO, Excel, Power BI ve SQL aranir. Guncel CV ve ogrenci transkripti istenir. Son basvuru tarihi 2026-06-22.',
  );
  const [aiMessage, setAiMessage] = useState('Parser hazir bekliyor. Kaynaktan gelen metni yapistirdiginda log burada akacak.');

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
      requiredDepartments: ['Yonetim Bilisim Sistemleri', 'Bilgisayar Muhendisligi'],
      requiredYears: [2, 3, 4],
      minGPA: Number(minGPA) || 0,
      requiredSkills,
      requiredDocuments,
      difficulty,
      careerImpact: Number(careerImpact) || 5,
      aiBrief: `• AI veya manuel ekleme ile olusturulan kayit\n• Gerekli belgeler: ${requiredDocuments.join(', ')}\n• Gerekli skilller: ${requiredSkills.join(', ')}\n• Minimum GNO: ${minGPA}`,
    });

    setTitle('');
    setCompany('');
    setDescription('');
    setAdminTab('list');
  };

  const handleSimulateParse = () => {
    if (!rawText.trim()) return;

    setAiMessage('Metin taraniyor. GNO, skill ve belge alanlari ayristiriliyor.');

    window.setTimeout(() => {
      setTitle('Akbank Genc Veri Analisti Staji');
      setCompany('Akbank');
      setCategory('staj');
      setSource('Akbank Kariyer');
      setDeadline('2026-06-22');
      setMinGPA('2.50');
      setRequiredSkills(['sql', 'power_bi', 'excel']);
      setRequiredDocuments(['cv', 'transcript']);
      setDifficulty('Orta');
      setCareerImpact(8);
      setDescription('Parser, ilandan GNO, skill ve belge alanlarini cikararak bu taslagi otomatik doldurdu.');
      setAiMessage('Parse tamamlandi. Taslak forma aktarildi. Son kontrolu yapip kaydi havuza alabilirsin.');
      setAdminTab('add');
    }, 700);
  };

  const getStatusStyle = (status: string) => {
    if (status === 'healthy') return 'status-safe';
    if (status === 'warning' || status === 'degraded') return 'status-warning';
    return 'status-critical';
  };

  const adminTabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'sources', label: 'API registry' },
    { id: 'ai_parse', label: 'AI parse' },
    { id: 'add', label: 'Yeni kayit' },
    { id: 'list', label: 'Ilan havuzu' },
  ];

  const topMetrics = [
    { label: 'Kaynak', value: `${PLATFORM_SOURCES.length}` },
    { label: 'Agent', value: `${AGENT_SNAPSHOTS.length}` },
    { label: 'Acik ilan', value: `${opportunities.length}` },
    { label: 'Degrede kaynak', value: `${PLATFORM_SOURCES.filter((item) => item.status !== 'healthy').length}` },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/72 p-4 backdrop-blur-md">
      <div className="surface-panel-strong flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-[2rem]">
        <div className="surface-dark flex items-start justify-between gap-4 px-6 py-5 text-white">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[var(--radar-accent)]">
                <Settings2 className="h-5 w-5" />
              </div>
              <div>
                <p className="display-font text-lg font-bold tracking-tight">Kurucu operasyon paneli</p>
                <p className="text-sm text-[var(--radar-muted-strong)]">
                  Kaynaklar, parse akisi ve ilan havuzu ayni kontrol katmaninda bulusur.
                </p>
              </div>
            </div>
          </div>

          <button type="button" onClick={onClose} className="button-secondary h-10 w-10 rounded-full p-0">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/6 px-6 py-5">
          <div className="grid gap-4 xl:grid-cols-[0.78fr_1.22fr]">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {topMetrics.map((metric) => (
                <div key={metric.label} className="surface-panel rounded-[1.35rem] p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--radar-muted)]">{metric.label}</p>
                  <p className="mt-3 text-3xl font-extrabold text-white">{metric.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 xl:justify-end">
              {adminTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-active={adminTab === tab.id}
                  onClick={() => setAdminTab(tab.id)}
                  className="dashboard-tab"
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          {adminTab === 'sources' && (
            <div className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
              <section className="surface-panel rounded-[2rem] p-5">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[var(--radar-accent)]" />
                  <h3 className="text-lg font-extrabold text-white">API ve kaynak registry</h3>
                </div>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--radar-muted-strong)]">
                  Her entegrasyon owner, auth tipi, cadence ve health sinyali ile saklanmali. UI bu gorunurlugu vermeli, worker ise arka planda senkronu yurutmeli.
                </p>

                <div className="mt-5 space-y-3">
                  {PLATFORM_SOURCES.map((sourceItem) => (
                    <article key={sourceItem.id} className="rounded-[1.35rem] border border-white/8 bg-white/4 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-white">{sourceItem.name}</p>
                          <p className="mt-1 text-xs text-[var(--radar-muted)]">{sourceItem.baseUrl}</p>
                        </div>
                        <span className={`status-pill ${getStatusStyle(sourceItem.status)}`}>{sourceItem.status}</span>
                      </div>
                      <div className="mt-4 grid gap-2 text-xs text-[var(--radar-muted)] sm:grid-cols-4">
                        <span>Tip: {sourceItem.type}</span>
                        <span>Latency: {sourceItem.latencyMs} ms</span>
                        <span>Bugun: {sourceItem.recordsToday}</span>
                        <span>Next: {sourceItem.nextSync}</span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-[var(--radar-muted-strong)]">{sourceItem.notes}</p>
                    </article>
                  ))}
                </div>
              </section>

              <div className="grid gap-5">
                <section className="surface-panel rounded-[2rem] p-5">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[var(--radar-accent)]" />
                    <h3 className="text-lg font-extrabold text-white">7/24 agent plani</h3>
                  </div>
                  <div className="mt-5 space-y-3">
                    {AGENT_SNAPSHOTS.map((agent) => (
                      <article key={agent.id} className="rounded-[1.3rem] border border-white/8 bg-white/4 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-extrabold text-white">{agent.name}</p>
                          <span className={`status-pill ${getStatusStyle(agent.status)}`}>{agent.status}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{agent.purpose}</p>
                        <p className="mt-3 text-xs text-[var(--radar-muted)]">
                          {agent.schedule} · Son calisma {agent.lastRun}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="surface-panel rounded-[2rem] p-5">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[var(--radar-accent)]" />
                    <h3 className="text-lg font-extrabold text-white">Runtime notlari</h3>
                  </div>
                  <div className="mt-5 grid gap-3">
                    {[
                      'Worker veya Edge Function yalnizca arka plan taramasi yapmali.',
                      'Scheduler her kaynak icin farkli cadence ile ping ve sync tetiklemeli.',
                      'Dusuk confidence parse kayitlari manuel review kuyru guna gitmeli.',
                      'Ogrenci paneline yalnizca sonuc ve durum ozetleri inmeli.',
                    ].map((item) => (
                      <div key={item} className="rounded-[1.25rem] border border-white/8 bg-[#08111f] px-4 py-4 text-sm leading-6 text-[var(--radar-muted-strong)]">
                        {item}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {adminTab === 'ai_parse' && (
            <div className="grid gap-5 xl:grid-cols-[1.04fr_0.96fr]">
              <section className="surface-panel rounded-[2rem] p-5">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="h-4 w-4 text-[var(--radar-accent)]" />
                  <h3 className="text-lg font-extrabold text-white">AI parse denemesi</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--radar-muted-strong)]">
                  Kaynaktan gelen duyuruyu buraya yapistir. Parser GNO, skill, belge ve tarih alanlarini ayiklayip taslak olustursun.
                </p>
                <textarea rows={12} value={rawText} onChange={(event) => setRawText(event.target.value)} className="field-textarea mt-5" />
                <button type="button" onClick={handleSimulateParse} className="button-primary mt-4 px-5 py-3 text-sm">
                  <Sparkles className="h-4 w-4" />
                  Parseri calistir
                </button>
              </section>

              <section className="surface-panel rounded-[2rem] p-5">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[var(--radar-accent)]" />
                  <h3 className="text-lg font-extrabold text-white">Parse log</h3>
                </div>
                <div className="mt-5 rounded-[1.5rem] border border-white/8 bg-[#04101c] p-5 text-sm leading-7 text-[var(--radar-accent)]">
                  {aiMessage}
                </div>
              </section>
            </div>
          )}

          {adminTab === 'add' && (
            <form onSubmit={handleSubmitAdd} className="surface-panel rounded-[2rem] p-5">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-[var(--radar-accent)]" />
                <h3 className="text-lg font-extrabold text-white">Yeni firsat kaydi</h3>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="admin-title">
                    Ilan basligi
                  </label>
                  <input id="admin-title" value={title} onChange={(event) => setTitle(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-company">
                    Sirket veya kurum
                  </label>
                  <input id="admin-company" value={company} onChange={(event) => setCompany(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-category">
                    Kategori
                  </label>
                  <select
                    id="admin-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as OpportunityCategory)}
                    className="field-select"
                  >
                    <option value="staj">Staj</option>
                    <option value="burs">Burs</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="yarışma">Yarisma</option>
                    <option value="sertifika">Sertifika</option>
                    <option value="akademik">Akademik</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-source">
                    Kaynak
                  </label>
                  <input id="admin-source" value={source} onChange={(event) => setSource(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-deadline">
                    Deadline
                  </label>
                  <input id="admin-deadline" type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-location">
                    Lokasyon
                  </label>
                  <input id="admin-location" value={location} onChange={(event) => setLocation(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-gpa">
                    Minimum GNO
                  </label>
                  <input id="admin-gpa" type="number" step="0.1" value={minGPA} onChange={(event) => setMinGPA(event.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-difficulty">
                    Zorluk
                  </label>
                  <select
                    id="admin-difficulty"
                    value={difficulty}
                    onChange={(event) => setDifficulty(event.target.value as 'Kolay' | 'Orta' | 'Zor')}
                    className="field-select"
                  >
                    <option value="Kolay">Kolay</option>
                    <option value="Orta">Orta</option>
                    <option value="Zor">Zor</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="field-label" htmlFor="admin-description">
                  Aciklama
                </label>
                <textarea
                  id="admin-description"
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="field-textarea"
                />
              </div>

              <div className="mt-5 rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                <p className="text-sm font-extrabold text-white">Aranan skilller</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skillPool.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => handleSkillToggle(skill.id)}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        requiredSkills.includes(skill.id)
                          ? 'bg-[var(--radar-accent)] text-[#041019]'
                          : 'border border-white/8 bg-white/4 text-[var(--radar-muted-strong)]'
                      }`}
                    >
                      {skill.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                <p className="text-sm font-extrabold text-white">Gerekli belgeler</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    ['cv', 'CV'],
                    ['transcript', 'Transkript'],
                    ['portfolio', 'Portfolyo'],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleDocToggle(value)}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        requiredDocuments.includes(value)
                          ? 'bg-[var(--radar-accent)] text-[#041019]'
                          : 'border border-white/8 bg-white/4 text-[var(--radar-muted-strong)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 max-w-xs">
                <label className="field-label" htmlFor="admin-impact">
                  Kariyer etkisi
                </label>
                <input
                  id="admin-impact"
                  type="number"
                  min="1"
                  max="10"
                  value={careerImpact}
                  onChange={(event) => setCareerImpact(Number(event.target.value))}
                  className="field-input"
                />
              </div>

              <button type="submit" className="button-primary mt-6 px-5 py-3 text-sm">
                Kaydi havuza ekle
              </button>
            </form>
          )}

          {adminTab === 'list' && (
            <section className="surface-panel rounded-[2rem] p-5">
              <h3 className="text-lg font-extrabold text-white">Ilan havuzu</h3>
              <div className="mt-5 space-y-3">
                {opportunities.map((opportunity) => (
                  <article key={opportunity.id} className="flex flex-col gap-4 rounded-[1.4rem] border border-white/8 bg-white/4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-base font-extrabold text-white">{opportunity.title}</p>
                      <p className="mt-2 text-sm text-[var(--radar-muted)]">
                        {opportunity.company} · {opportunity.category} · deadline {opportunity.deadline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteOpportunity(opportunity.id)}
                      className="inline-flex items-center gap-2 rounded-full border border-[rgba(239,127,114,0.2)] bg-[rgba(239,127,114,0.1)] px-4 py-2 text-xs font-bold text-[#ffb1a7]"
                    >
                      <Trash2 className="h-4 w-4" />
                      Kaydi sil
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
