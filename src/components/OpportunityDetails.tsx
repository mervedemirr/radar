import { useEffect, useState } from 'react';
import { Opportunity, StudentProfile } from '../types';
import {
  calculateCareerImpactScore,
  calculateMatchScore,
  calculateRisk,
  getDaysRemaining,
  getMissingDocuments,
  getMissingSkills,
} from '../utils/scoring';
import {
  AlertTriangle,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  MapPin,
  Sparkles,
  Target,
  X,
} from 'lucide-react';

interface OpportunityDetailsProps {
  opportunity: Opportunity;
  student: StudentProfile;
  onClose: () => void;
  onToggleSave: (oppId: string) => void;
  isSaved: boolean;
}

export default function OpportunityDetails({
  opportunity,
  student,
  onClose,
  onToggleSave,
  isSaved,
}: OpportunityDetailsProps) {
  const daysLeft = getDaysRemaining(opportunity.deadline);
  const matchScore = calculateMatchScore(student, opportunity);
  const riskAnalysis = calculateRisk(opportunity.deadline);
  const careerImpact = calculateCareerImpactScore(student, opportunity);
  const missingDocs = getMissingDocuments(student, opportunity);
  const missingSkills = getMissingSkills(student, opportunity);
  const [reminderNote, setReminderNote] = useState('');
  const [checklist, setChecklist] = useState<{ id: string; text: string; checked: boolean }[]>([]);

  useEffect(() => {
    const docNames: Record<string, string> = {
      cv: 'CV dosyasini guncelle',
      transcript: 'Transkripti indir',
      portfolio: 'Portfolyo veya GitHub vitrini ekle',
      linkedin: 'LinkedIn profilini duzenle',
      github: 'GitHub profilini bagla',
      motivasyon_mektubu: 'Motivasyon mektubunu hazirla',
    };

    const docTasks = opportunity.requiredDocuments.map((doc) => ({
      id: `doc-${doc}`,
      text: docNames[doc] ?? `${doc} belgesini hazirla`,
      checked: !missingDocs.some((item) => item.toLowerCase().includes(doc.toLowerCase())),
    }));

    const skillTasks = opportunity.requiredSkills.slice(0, 4).map((skill) => ({
      id: `skill-${skill}`,
      text: `${skill} alanini tekrar et`,
      checked: !missingSkills.includes(skill),
    }));

    setChecklist([
      ...docTasks,
      ...skillTasks,
      { id: 'review', text: 'Resmi basvuru sayfasini yeniden kontrol et', checked: false },
      { id: 'submit', text: 'Formu son gonderimden once bir kez daha gozden gecir', checked: false },
    ]);
  }, [missingDocs, missingSkills, opportunity]);

  const isGpaSatisfied = student.gpa >= opportunity.minGPA;
  const isDeptSatisfied =
    opportunity.requiredDepartments.length === 0 ||
    opportunity.requiredDepartments.some(
      (department) =>
        department.toLowerCase().replace(/\s/g, '') === student.department.toLowerCase().replace(/\s/g, ''),
    );
  const isYearSatisfied =
    !opportunity.requiredYears || opportunity.requiredYears.length === 0 || opportunity.requiredYears.includes(student.year);

  const toggleChecklistItem = (taskId: string) => {
    setChecklist((current) =>
      current.map((task) => (task.id === taskId ? { ...task, checked: !task.checked } : task)),
    );
  };

  const handleReminder = () => {
    setReminderNote(`Takvim notu hazirlandi. Son tarih ${opportunity.deadline} ve kalan sure ${daysLeft} gun olarak isaretlendi.`);
  };

  const getRiskStyle = (level: string) => {
    if (level === 'Kritik') return 'status-critical';
    if (level === 'Yuksek' || level === 'Yüksek') return 'status-warning';
    if (level === 'Orta') return 'status-info';
    return 'status-safe';
  };

  const progressCount = checklist.filter((item) => item.checked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="surface-panel-strong flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem]">
        <div className="surface-dark flex items-start justify-between gap-4 px-6 py-5 text-white">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="status-pill status-info">%{matchScore} eslesme</span>
              <span className={`status-pill ${getRiskStyle(riskAnalysis.level)}`}>{riskAnalysis.level}</span>
            </div>
            <h2 className="display-font mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{opportunity.title}</h2>
            <p className="mt-2 text-sm font-semibold text-[var(--radar-muted-strong)]">{opportunity.company}</p>
          </div>

          <button type="button" onClick={onClose} className="button-secondary h-10 w-10 rounded-full p-0">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid overflow-y-auto xl:grid-cols-[0.72fr_1.28fr]">
          <aside className="border-b border-white/8 p-6 xl:border-b-0 xl:border-r">
            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              <div className="surface-panel rounded-[1.45rem] p-5">
                <div className="flex items-center gap-2 text-[var(--radar-accent)]">
                  <AlertTriangle className="h-4 w-4" />
                  <p className="kicker">Kacirma riski</p>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-white">{riskAnalysis.level}</p>
                <p className="mt-2 text-sm text-[var(--radar-muted)]">
                  {daysLeft >= 0 ? `${daysLeft} gun kaldi` : 'Suresi doldu'}
                </p>
              </div>

              <div className="surface-panel rounded-[1.45rem] p-5">
                <div className="flex items-center gap-2 text-[var(--radar-accent)]">
                  <Target className="h-4 w-4" />
                  <p className="kicker">Kariyer etkisi</p>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-white">{careerImpact}/100</p>
                <p className="mt-2 text-sm text-[var(--radar-muted)]">Priority score icinde agirlik alir.</p>
              </div>

              <div className="surface-panel rounded-[1.45rem] p-5">
                <div className="flex items-center gap-2 text-[var(--radar-accent)]">
                  <ClipboardList className="h-4 w-4" />
                  <p className="kicker">Checklist</p>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-white">{progressCount}/{checklist.length}</p>
                <p className="mt-2 text-sm text-[var(--radar-muted)]">Hazirlik adimlarin burada takip edilir.</p>
              </div>
            </div>

            <div className="mt-6 rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
              <h3 className="text-lg font-extrabold text-white">Uygunluk kontrolu</h3>
              <div className="mt-4 space-y-3">
                {[
                  {
                    label: 'Bolum',
                    body:
                      opportunity.requiredDepartments.length === 0
                        ? 'Bolum kisitlamasi yok'
                        : opportunity.requiredDepartments.join(', '),
                    ok: isDeptSatisfied,
                  },
                  {
                    label: 'Sinif',
                    body:
                      !opportunity.requiredYears || opportunity.requiredYears.length === 0
                        ? 'Sinif kisitlamasi yok'
                        : `${opportunity.requiredYears.join(', ')}. sinif uygun`,
                    ok: isYearSatisfied,
                  },
                  {
                    label: 'GNO',
                    body: `Minimum ${opportunity.minGPA} / senin ortalaman ${student.gpa}`,
                    ok: isGpaSatisfied,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-3 rounded-[1.15rem] border border-white/8 bg-[#08111f] p-4">
                    <div>
                      <p className="text-sm font-extrabold text-white">{item.label}</p>
                      <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{item.body}</p>
                    </div>
                    <span className={`status-pill ${item.ok ? 'status-safe' : 'status-warning'}`}>{item.ok ? 'Uygun' : 'Dikkat'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button type="button" onClick={() => onToggleSave(opportunity.id)} className="button-secondary px-5 py-3 text-sm">
                {isSaved ? 'Takipten cikar' : 'Takibe al'}
              </button>
              <button type="button" onClick={handleReminder} className="button-secondary px-5 py-3 text-sm">
                <Calendar className="h-4 w-4" />
                Hatirlatma hazirla
              </button>
              <a
                href={opportunity.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="button-primary px-5 py-3 text-sm"
              >
                Resmi basvuru sayfasina git
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            {reminderNote && (
              <p className="mt-4 rounded-[1.2rem] border border-[rgba(61,220,145,0.18)] bg-[rgba(61,220,145,0.08)] px-4 py-3 text-sm leading-6 text-[var(--radar-muted-strong)]">
                {reminderNote}
              </p>
            )}
          </aside>

          <main className="space-y-6 p-6">
            <section className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--radar-accent)]" />
                <h3 className="text-lg font-extrabold text-white">AI duyuru ozeti</h3>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--radar-muted-strong)]">{opportunity.aiBrief}</p>
            </section>

            <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
              <article className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[var(--radar-accent)]" />
                  <h3 className="text-lg font-extrabold text-white">Aciklama ve kapsam</h3>
                </div>
                <p className="mt-4 text-sm leading-7 text-[var(--radar-muted-strong)]">{opportunity.description}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--radar-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseBusiness className="h-3.5 w-3.5" />
                    {opportunity.source}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {opportunity.location}
                  </span>
                </div>
              </article>

              <article className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                <h3 className="text-lg font-extrabold text-white">Eksik alanlar</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.25rem] border border-white/8 bg-[#08111f] p-4">
                    <p className="kicker">Eksik belgeler</p>
                    <div className="mt-3 space-y-2">
                      {missingDocs.length > 0 ? (
                        missingDocs.map((doc) => (
                          <div key={doc} className="status-pill status-warning w-fit">
                            {doc}
                          </div>
                        ))
                      ) : (
                        <span className="status-pill status-safe">Belge acigi yok</span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[1.25rem] border border-white/8 bg-[#08111f] p-4">
                    <p className="kicker">Eksik yetkinlikler</p>
                    <div className="mt-3 space-y-2">
                      {missingSkills.length > 0 ? (
                        missingSkills.map((skill) => (
                          <div key={skill} className="status-pill status-info w-fit">
                            {skill}
                          </div>
                        ))
                      ) : (
                        <span className="status-pill status-safe">Skill acigi yok</span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </section>

            <section className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-[var(--radar-accent)]" />
                  <h3 className="text-lg font-extrabold text-white">Hazirlik checklist'i</h3>
                </div>
                <span className="meta-pill">{progressCount}/{checklist.length} tamamlandi</span>
              </div>
              <div className="mt-5 grid gap-3">
                {checklist.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleChecklistItem(task.id)}
                    className="flex items-start gap-3 rounded-[1.2rem] border border-white/8 bg-[#08111f] px-4 py-4 text-left transition hover:bg-[#0b1727]"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        task.checked
                          ? 'border-[rgba(61,220,145,0.3)] bg-[rgba(61,220,145,0.12)] text-[var(--radar-accent)]'
                          : 'border-white/10 text-transparent'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </span>
                    <span className={`text-sm leading-6 ${task.checked ? 'text-[var(--radar-muted)] line-through' : 'text-[var(--radar-muted-strong)]'}`}>
                      {task.text}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
