import { useEffect, useMemo, useState } from 'react';
import { StudentProfile } from '../types';
import { CAREER_PRESETS, SKILL_CATEGORIES } from '../data/opportunities';
import {
  BookmarkCheck,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileCheck,
  Sparkles,
  User,
} from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: (profile: StudentProfile) => void;
}

const interestOptions = [
  { id: 'burs', label: 'Burs destegi', desc: 'Maddi destek ve uzun sureli burs cagrilari.' },
  { id: 'staj', label: 'Staj programlari', desc: 'Kurumsal staj ve MT akislari.' },
  { id: 'hackathon', label: 'Hackathon', desc: 'Kisa sureli teknik rekabet ortamı.' },
  { id: 'yarışma', label: 'Teknik yarisma', desc: 'Case, proje veya urun odakli cagrilar.' },
  { id: 'sertifika', label: 'Bootcamp', desc: 'Kisa ama hizli yetkinlik kazanimi.' },
  { id: 'akademik', label: 'Akademik cagrilar', desc: 'Laboratuvar, burs ve arastirma alanlari.' },
];

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('Samsun Ondokuz Mayıs Üniversitesi');
  const [department, setDepartment] = useState('Yönetim Bilişim Sistemleri');
  const [year, setYear] = useState(3);
  const [gpa, setGpa] = useState('3.12');
  const [careerGoal, setCareerGoal] = useState('Data Analyst');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [documents, setDocuments] = useState({
    cv: true,
    transcript: false,
    portfolio: true,
    linkedin: true,
    github: true,
  });
  const [interests, setInterests] = useState<string[]>(['staj', 'burs', 'hackathon', 'sertifika']);
  const [aiMessage, setAiMessage] = useState('');

  useEffect(() => {
    const preset = CAREER_PRESETS.find((item) => item.id === careerGoal);
    if (!preset) return;

    setSelectedSkills((current) => {
      const merged = new Set([...current, ...preset.coreSkills]);
      return Array.from(merged);
    });
  }, [careerGoal]);

  const currentPreset = CAREER_PRESETS.find((item) => item.id === careerGoal);
  const selectedSkillCount = selectedSkills.length;
  const documentReadyCount = Object.values(documents).filter(Boolean).length;
  const completionRate = Math.round(((step - 1) / 5) * 100);

  const selectedSkillLabels = useMemo(
    () =>
      SKILL_CATEGORIES.flatMap((group) => group.skills)
        .filter((skill) => selectedSkills.includes(skill.id))
        .slice(0, 6)
        .map((skill) => skill.name),
    [selectedSkills],
  );

  const toggleSkill = (skillId: string) => {
    setSelectedSkills((current) =>
      current.includes(skillId) ? current.filter((skill) => skill !== skillId) : [...current, skillId],
    );
  };

  const toggleInterest = (interestId: string) => {
    setInterests((current) =>
      current.includes(interestId) ? current.filter((item) => item !== interestId) : [...current, interestId],
    );
  };

  const handleDocToggle = (docKey: 'cv' | 'transcript' | 'portfolio' | 'linkedin' | 'github') => {
    setDocuments((current) => ({ ...current, [docKey]: !current[docKey] }));
  };

  const triggerAiSimulation = () => {
    const messages = [
      "Profil girdileri normalize ediliyor.",
      `Hedef rol ${careerGoal} ile skill seti karsilastiriliyor.`,
      `Belge envanteri kontrol edildi. Hazir dosya sayisi ${documentReadyCount}.`,
      `Secilen ${selectedSkillCount} yetkinlik icin ilk risk ve etki katsayisi kuruluyor.`,
      'Kisisel queue ve dashboard bloklari hazirlaniyor.',
      'Onboarding tamamlandi. Ogrenci operasyon paneli aciliyor.',
    ];

    let index = 0;
    setAiMessage(messages[0]);

    const interval = window.setInterval(() => {
      index += 1;
      if (index < messages.length) {
        setAiMessage(messages[index]);
        return;
      }

      window.clearInterval(interval);

      const finalProfile: StudentProfile = {
        name: name || 'Ogrenci',
        university,
        department,
        year: Number(year),
        gpa: Number(gpa) || 0,
        careerGoal,
        skills: selectedSkills,
        documents,
        interests,
        completedOnboarding: true,
      };

      window.setTimeout(() => {
        onComplete(finalProfile);
      }, 900);
    }, 650);
  };

  const handleNext = () => {
    if (step < 5) {
      setStep((current) => current + 1);
      return;
    }

    if (step === 5) {
      setStep(6);
      triggerAiSimulation();
    }
  };

  const handlePrev = () => {
    if (step > 1 && step < 6) {
      setStep((current) => current - 1);
    }
  };

  return (
    <div className="app-shell">
      <div className="section-shell grid min-h-[100dvh] gap-6 py-8 lg:grid-cols-[0.4fr_0.6fr] lg:items-center lg:py-12">
        <aside className="surface-dark rounded-[2rem] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[var(--radar-accent)]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <p className="display-font text-xl font-bold text-white">Profil kurulumu</p>
              <p className="text-sm text-[var(--radar-muted)]">Ogrenci operasyon paneli icin ilk veri seti</p>
            </div>
          </div>

          <div className="mt-8 rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="kicker">Ilerleme</p>
                <p className="mt-2 text-3xl font-extrabold text-white">%{step < 6 ? completionRate : 100}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-[var(--radar-muted)]">Adim {Math.min(step, 5)} / 5</p>
                <p className="mt-1 text-xs text-[var(--radar-muted)]">Landing, dashboard ve queue bu profil ile calisacak.</p>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#41d6c3,#22b6ab)] transition-all duration-300"
                style={{ width: `${step < 6 ? completionRate : 100}%` }}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="surface-panel rounded-[1.45rem] p-5">
              <p className="kicker">Anlik ozet</p>
              <div className="mt-4 space-y-3 text-sm text-[var(--radar-muted-strong)]">
                <div className="flex items-center justify-between gap-3">
                  <span>Rol hedefi</span>
                  <span className="font-bold text-white">{currentPreset?.name ?? 'Secilmedi'}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Secilen skill</span>
                  <span className="font-bold text-white">{selectedSkillCount}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Hazir belge</span>
                  <span className="font-bold text-white">{documentReadyCount}/5</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Ilgi alani</span>
                  <span className="font-bold text-white">{interests.length}</span>
                </div>
              </div>
            </div>

            <div className="surface-panel rounded-[1.45rem] p-5">
              <p className="kicker">Profil preview</p>
              <h2 className="mt-3 text-xl font-extrabold text-white">{name || 'Ismini ekle'}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">
                {department || 'Bolum bilgisi'} · {university || 'Universite'} · {year}. sinif
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedSkillLabels.length > 0 ? (
                  selectedSkillLabels.map((skill) => (
                    <span key={skill} className="meta-pill">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-[var(--radar-muted)]">Skill secimi yaptikca burada gorunecek.</span>
                )}
              </div>
            </div>
          </div>
        </aside>

        <section className="surface-panel-strong rounded-[2rem]">
          {step < 6 && (
            <div className="border-b border-white/6 px-6 py-5 sm:px-8">
              <p className="text-sm font-semibold text-[var(--radar-muted)]">Onboarding akisi</p>
              <h1 className="display-font mt-2 text-3xl font-bold tracking-tight text-white">
                {step === 1 && 'Seni taniyalim'}
                {step === 2 && 'Hedef rolu sec'}
                {step === 3 && 'Yetkinlik alanini isaretle'}
                {step === 4 && 'Belge envanterini kur'}
                {step === 5 && 'Oncelikli firsat turlerini belirle'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--radar-muted)]">
                Bu akisin cikisi ogrenci panelindeki priority queue, skill gap ve assistant bloklarini besler.
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 p-6 sm:p-8 md:grid-cols-2">
              <div className="md:col-span-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm font-semibold text-[var(--radar-muted-strong)]">
                  <User className="h-4 w-4 text-[var(--radar-accent)]" />
                  Akademik kimlik
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="field-label" htmlFor="onboard-name">
                  Ad soyad
                </label>
                <input
                  id="onboard-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Merve Demir"
                  className="field-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="field-label" htmlFor="onboard-university">
                  Universite
                </label>
                <input
                  id="onboard-university"
                  value={university}
                  onChange={(event) => setUniversity(event.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label" htmlFor="onboard-department">
                  Bolum
                </label>
                <input
                  id="onboard-department"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label className="field-label" htmlFor="onboard-year">
                  Sinif
                </label>
                <select
                  id="onboard-year"
                  value={year}
                  onChange={(event) => setYear(Number(event.target.value))}
                  className="field-select"
                >
                  <option value={1}>1. sinif</option>
                  <option value={2}>2. sinif</option>
                  <option value={3}>3. sinif</option>
                  <option value={4}>4. sinif</option>
                  <option value={5}>Lisansustu</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="field-label" htmlFor="onboard-gpa">
                  Genel not ortalamasi
                </label>
                <input
                  id="onboard-gpa"
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  value={gpa}
                  onChange={(event) => setGpa(event.target.value)}
                  placeholder="3.12"
                  className="field-input"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm font-semibold text-[var(--radar-muted-strong)]">
                <Briefcase className="h-4 w-4 text-[var(--radar-accent)]" />
                Kariyer yonu
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {CAREER_PRESETS.map((preset) => {
                  const isActive = careerGoal === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCareerGoal(preset.id)}
                      className={`rounded-[1.4rem] border p-5 text-left transition ${
                        isActive
                          ? 'border-[rgba(61,220,145,0.3)] bg-[rgba(61,220,145,0.1)]'
                          : 'border-white/8 bg-white/4 hover:bg-white/6'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-extrabold text-white">{preset.name}</p>
                          <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{preset.description}</p>
                        </div>
                        {isActive && <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--radar-accent)]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-5 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm font-semibold text-[var(--radar-muted-strong)]">
                <BookOpen className="h-4 w-4 text-[var(--radar-accent)]" />
                Skill profile
              </div>

              <div className="grid gap-5">
                {SKILL_CATEGORIES.map((category) => (
                  <section key={category.id} className="rounded-[1.45rem] border border-white/8 bg-white/4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-lg font-extrabold text-white">{category.name}</h2>
                      <span className="text-xs font-semibold text-[var(--radar-muted)]">
                        {currentPreset?.coreSkills.filter((skill) => category.skills.some((item) => item.id === skill)).length ?? 0} oneri
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {category.skills.map((skill) => {
                        const isSelected = selectedSkills.includes(skill.id);
                        const isRecommended = currentPreset?.coreSkills.includes(skill.id);
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => toggleSkill(skill.id)}
                            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                              isSelected
                                ? 'bg-[var(--radar-accent)] text-[#041019]'
                                : isRecommended
                                ? 'border border-[rgba(61,220,145,0.2)] bg-[rgba(61,220,145,0.08)] text-[var(--radar-accent)]'
                                : 'border border-white/8 bg-white/4 text-[var(--radar-muted-strong)]'
                            }`}
                          >
                            {skill.name}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-4 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm font-semibold text-[var(--radar-muted-strong)]">
                <FileCheck className="h-4 w-4 text-[var(--radar-accent)]" />
                Belge klasoru
              </div>

              {[
                {
                  key: 'cv' as const,
                  title: 'Guncel CV',
                  body: 'Basvuru akislarinin buyuk bolumu bu dosya ile baslar.',
                },
                {
                  key: 'transcript' as const,
                  title: 'Transkript',
                  body: 'GNO barajli ilanlar ve burslar icin zorunludur.',
                },
                {
                  key: 'portfolio' as const,
                  title: 'Portfolyo veya GitHub vitrini',
                  body: 'Ozellikle teknik ve urun odakli cagrilarda belirleyicidir.',
                },
                {
                  key: 'linkedin' as const,
                  title: 'LinkedIn profili',
                  body: 'Kurumsal gorunurluk ve hizli referans icin kritik bir katmandir.',
                },
                {
                  key: 'github' as const,
                  title: 'GitHub profili',
                  body: 'Kod ve proje gecmisi dogrudan buradan okunur.',
                },
              ].map((document) => {
                const active = documents[document.key];
                return (
                  <button
                    key={document.key}
                    type="button"
                    onClick={() => handleDocToggle(document.key)}
                    className={`rounded-[1.45rem] border p-5 text-left transition ${
                      active
                        ? 'border-[rgba(61,220,145,0.28)] bg-[rgba(61,220,145,0.1)]'
                        : 'border-white/8 bg-white/4 hover:bg-white/6'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-extrabold text-white">{document.title}</p>
                        <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{document.body}</p>
                      </div>
                      <span className={`status-pill ${active ? 'status-safe' : 'status-warning'}`}>
                        {active ? 'Hazir' : 'Eksik'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 5 && (
            <div className="grid gap-4 p-6 sm:p-8 md:grid-cols-2">
              <div className="md:col-span-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm font-semibold text-[var(--radar-muted-strong)]">
                  <BookmarkCheck className="h-4 w-4 text-[var(--radar-accent)]" />
                  Firsat secimi
                </div>
              </div>

              {interestOptions.map((interest) => {
                const isActive = interests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    className={`rounded-[1.45rem] border p-5 text-left transition ${
                      isActive
                        ? 'border-[rgba(61,220,145,0.3)] bg-[rgba(61,220,145,0.1)]'
                        : 'border-white/8 bg-white/4 hover:bg-white/6'
                    }`}
                  >
                    <p className="text-lg font-extrabold text-white">{interest.label}</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--radar-muted)]">{interest.desc}</p>
                  </button>
                );
              })}
            </div>
          )}

          {step === 6 && (
            <div className="surface-dark flex min-h-[520px] flex-col items-center justify-center gap-6 rounded-[2rem] p-8 text-center">
              <div className="flex h-16 w-16 animate-spin items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-[var(--radar-accent)]">
                <Cpu className="h-7 w-7" />
              </div>
              <div>
                <p className="kicker">Karar motoru hazirlaniyor</p>
                <h2 className="display-font mt-2 text-3xl font-bold tracking-tight text-white">
                  Kisisel queue kuruluyor
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-[var(--radar-muted)]">
                  Skill gap, belge hazirligi ve ilk priority score bloklari ayni anda olusturuluyor.
                </p>
              </div>
              <div className="w-full max-w-xl rounded-[1.5rem] border border-white/8 bg-[#040a14] p-5 text-left">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--radar-muted)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--radar-accent)]" />
                  Decision log
                </div>
                <p className="text-sm leading-7 text-[var(--radar-accent)]">{aiMessage}</p>
              </div>
            </div>
          )}

          {step < 6 && (
            <div className="flex flex-col gap-3 border-t border-white/6 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              {step === 1 ? (
                <p className="text-sm text-[var(--radar-muted)]">Bu akisin sonunda dashboard hazir olur.</p>
              ) : (
                <button type="button" onClick={handlePrev} className="button-ghost px-1 py-2 text-sm">
                  <ChevronLeft className="h-4 w-4" />
                  Geri don
                </button>
              )}

              <button type="button" onClick={handleNext} className="button-primary px-5 py-3 text-sm">
                {step === 5 ? 'Panele gec' : 'Devam et'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
