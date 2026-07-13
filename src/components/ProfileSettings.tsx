import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, FileText, GraduationCap, Radar, Save, Upload, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { emptyProfile, loadProfile, saveProfile, type StudentAppProfile } from '../lib/profileStore';
import { INTEREST_BLURBS } from '../data/categories';

const INTEREST_OPTIONS = [
  { id: 'burs', label: 'Burs' }, { id: 'staj', label: 'Staj' },
  { id: 'hackathon', label: 'Hackathon' }, { id: 'yarışma', label: 'Yarışma' },
  { id: 'sertifika', label: 'Sertifika' }, { id: 'akademik', label: 'Akademik' },
];
const DOC_OPTIONS = [
  { key: 'cv', label: 'CV' }, { key: 'transcript', label: 'Transkript' },
  { key: 'portfolio', label: 'Portfolyo' }, { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
] as const;

interface ProfileSettingsProps {
  onBack: () => void;
}

export default function ProfileSettings({ onBack }: ProfileSettingsProps) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentAppProfile>(
    () => (user?.email ? loadProfile(user.email) ?? emptyProfile() : emptyProfile()),
  );
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  function toggleInterest(id: string) {
    setProfile((p) => ({
      ...p,
      interests: p.interests.includes(id) ? p.interests.filter((i) => i !== id) : [...p.interests, id],
    }));
  }
  function toggleDoc(key: keyof StudentAppProfile['documents']) {
    setProfile((p) => ({ ...p, documents: { ...p.documents, [key]: !p.documents[key] } }));
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!user?.email) return;
    setBusy(true);
    saveProfile(user.email, profile);
    setSaved(true);
    setBusy(false);
    window.setTimeout(() => setSaved(false), 2500);
  }

  if (!user?.email) {
    return (
      <div className="landing-bright min-h-[100dvh]">
        <div className="lb-shell flex min-h-[72px] items-center">
          <button type="button" onClick={onBack} className="lb-btn lb-btn-ghost !px-0"><ArrowLeft className="h-4 w-4" /> Geri</button>
        </div>
        <div className="lb-shell py-20 text-center">
          <div className="lb-card mx-auto max-w-md p-8">
            <p className="display-font text-lg font-bold lb-ink">Profil ayarları için giriş yap</p>
            <p className="mt-2 text-sm lb-ink-soft">Profilini düzenlemek için önce Google hesabınla giriş yapmalısın.</p>
            <button type="button" onClick={onBack} className="lb-btn lb-btn-primary mt-5">Geri dön</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="landing-bright min-h-[100dvh]">
      <header className="sticky top-0 z-50 border-b border-[var(--lb-stroke)] bg-[rgba(247,250,244,0.82)] backdrop-blur-xl">
        <div className="lb-shell flex min-h-[72px] items-center justify-between gap-4 py-3">
          <button type="button" onClick={onBack} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><Radar className="h-5 w-5" /></div>
            <div className="leading-tight text-left">
              <p className="display-font text-sm font-bold lb-ink">Fırsat Kaçırma Radarı</p>
              <p className="text-xs lb-muted">Profil ayarları</p>
            </div>
          </button>
          <button type="button" onClick={onBack} className="lb-btn lb-btn-ghost !px-0"><ArrowLeft className="h-4 w-4" /> Geri</button>
        </div>
      </header>

      <section className="lb-shell py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="lb-card mx-auto max-w-2xl p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]"><GraduationCap className="h-6 w-6" /></div>
            <div>
              <span className="lb-pill lb-pill-lime">Profil ayarları</span>
              <h1 className="display-font mt-1.5 text-2xl font-bold lb-ink">Profilini güncelle</h1>
            </div>
          </div>
          <p className="mt-3 text-sm lb-ink-soft">Bilgilerin değiştikçe buradan güncelle; radarın tahminini ve fırsat eşleşmelerini buna göre yeniler.</p>

          <form onSubmit={handleSave} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="lb-field">
                <label htmlFor="ps-name" className="lb-label">Ad Soyad</label>
                <input id="ps-name" className="lb-input" type="text" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} placeholder="Adın Soyadın" />
              </div>
              <div className="lb-field">
                <label htmlFor="ps-gpa" className="lb-label">GNO</label>
                <input id="ps-gpa" className="lb-input" type="text" inputMode="decimal" value={String(profile.gpa || '')} onChange={(e) => setProfile({ ...profile, gpa: parseFloat(e.target.value.replace(',', '.')) || 0 })} placeholder="Örn. 3.12" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="lb-field">
                <label htmlFor="ps-uni" className="lb-label">Üniversite</label>
                <input id="ps-uni" className="lb-input" type="text" value={profile.university} onChange={(e) => setProfile({ ...profile, university: e.target.value })} placeholder="Üniversiten" />
              </div>
              <div className="lb-field">
                <label htmlFor="ps-dept" className="lb-label">Bölüm</label>
                <input id="ps-dept" className="lb-input" type="text" value={profile.department} onChange={(e) => setProfile({ ...profile, department: e.target.value })} placeholder="Bölümün" />
              </div>
            </div>
            <div className="lb-field">
              <label htmlFor="ps-year" className="lb-label">Sınıf</label>
              <select id="ps-year" className="lb-select" value={String(profile.year)} onChange={(e) => setProfile({ ...profile, year: parseInt(e.target.value, 10) || 1 })}>
                <option value="1">1. sınıf</option><option value="2">2. sınıf</option>
                <option value="3">3. sınıf</option><option value="4">4. sınıf</option>
                <option value="5">5. sınıf</option>
              </select>
            </div>
            <div className="lb-field">
              <label htmlFor="ps-bio" className="lb-label">Kendinden bahset <span className="lb-helper">(ilgi alanların, hedeflerin, neler yapıyorsun)</span></label>
              <textarea id="ps-bio" className="lb-textarea" value={profile.bio ?? ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Örn. 3. sınıf YBS öğrencisiyim, veri analizi ve yapay zekaya ilgi duyuyorum. Python ve SQL çalışıyorum, hackathonlara katılmayı seviyorum…" />
            </div>
            <div className="lb-field">
              <span className="lb-label">İlgi alanların</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((it) => (
                  <button key={it.id} type="button" onClick={() => toggleInterest(it.id)} className={`lb-chip ${profile.interests.includes(it.id) ? 'lb-chip--on' : ''}`}>{it.label}</button>
                ))}
              </div>
              {profile.interests.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {profile.interests.map((it) => (
                    <div key={it} className="rounded-[12px] bg-[var(--lb-surface-tint)] p-3">
                      <p className="text-xs font-bold lb-ink">{INTEREST_OPTIONS.find((o) => o.id === it)?.label ?? it}</p>
                      <p className="mt-0.5 text-[0.72rem] leading-4 lb-ink-soft">{INTEREST_BLURBS[it] ?? ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lb-field">
              <span className="lb-label">Hazır belgeler</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {DOC_OPTIONS.map((d) => (
                  <button key={d.key} type="button" onClick={() => toggleDoc(d.key)} className={`lb-chip ${profile.documents[d.key] ? 'lb-chip--on' : ''}`}>
                    {profile.documents[d.key] && <Check className="h-3.5 w-3.5" />} {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lb-field">
              <span className="lb-label">CV yükle (yüzde değerini artırır)</span>
              <div className="mt-2 rounded-[16px] border border-dashed border-[var(--lb-input-border)] bg-[var(--lb-surface-tint)] px-4 py-4">
                {profile.cvFileName ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(15,169,104,0.14)] text-[var(--lb-emerald)]"><FileText className="h-4 w-4" /></span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold lb-ink">{profile.cvFileName}</p>
                        <p className="text-xs lb-muted">CV yüklendi · uygunluk yüzden artar</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setProfile((p) => ({ ...p, cvFileName: undefined, documents: { ...p.documents, cv: false } }))} className="lb-btn lb-btn-ghost !px-2 !py-2" aria-label="CV'yi kaldır"><X className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-1.5 text-center">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--lb-surface)] text-[var(--lb-emerald)]"><Upload className="h-4 w-4" /></span>
                    <span className="text-sm font-bold lb-ink">CV dosyanı seç (PDF)</span>
                    <span className="text-xs lb-muted">Yüklediğinde "CV" otomatik işaretlenir</span>
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setProfile((p) => ({ ...p, cvFileName: f.name, documents: { ...p.documents, cv: true } })); e.target.value = ''; }} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button type="submit" className="lb-btn lb-btn-primary" disabled={busy}>
                {busy ? 'Kaydediliyor…' : 'Profili kaydet'} <Save className="h-4 w-4" />
              </button>
              {saved && <span className="lb-pill lb-pill-emerald"><Check className="h-3 w-3" /> Kaydedildi</span>}
            </div>
          </form>
        </motion.div>
      </section>
    </div>
  );
}
