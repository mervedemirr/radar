import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import RadarBrandIcon from './RadarBrandIcon';
import { SignIn, SignUp } from '@clerk/clerk-react';

interface LoginPageProps {
  onBack: () => void;
}

const brandTrust = [
  { icon: Zap, text: '2 dakikada başla, profilini oluştur' },
  { icon: ShieldCheck, text: 'Verilerin güvende, şifreli saklanır' },
  { icon: CheckCircle2, text: 'Burs, staj, hackathon — hepsi tek radar' },
];

export default function LoginPage({ onBack }: LoginPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  const year = new Date().getFullYear();

  return (
    <div className="landing-bright lb-auth relative">
      {/* Geri butonu — sayfanın sol üstüne sabitlenmiş */}
      <button type="button" onClick={onBack} className="absolute left-5 top-5 z-50 flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-sm font-bold text-[var(--lb-ink)] shadow-sm backdrop-blur-md transition hover:bg-white hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> Geri
      </button>

      {/* Brand panel — lime + radar pulse signature */}
      <aside className="lb-auth-brand">
        <div className="absolute right-6 top-1/2 h-44 w-44 -translate-y-1/2 opacity-90">
          <div className="lb-pulse-ring inset-0" />
          <div className="lb-pulse-ring lb-pulse-ring--2 inset-0" />
          <div className="lb-pulse-ring lb-pulse-ring--3 inset-0" />
          <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-[0_8px_24px_rgba(11,61,63,0.18)]">
            <RadarBrandIcon className="h-12 w-12 rounded-full" />
          </div>
        </div>
        <div />
        <div className="relative">
          <div className="flex items-center gap-3">
            <RadarBrandIcon className="h-12 w-12 rounded-[14px]" />
            <p className="display-font text-lg font-bold lb-ink">Fırsat Kaçırma Radarı</p>
          </div>
          <h1 className="display-font mt-6 text-[clamp(1.7rem,3.2vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.02em] lb-ink lb-text-balance">
            Fırsatları erkenden yakala, hiçbirini kaçırma.
          </h1>
          <ul className="mt-8 space-y-3">
            {brandTrust.map((b) => (
              <li key={b.text} className="flex items-center gap-2.5 text-sm font-semibold lb-ink">
                <b.icon className="h-4 w-4 text-[var(--lb-emerald)]" /> {b.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs font-semibold lb-muted">© {year} Fırsat Kaçırma Radarı</p>
      </aside>

      {/* Form panel */}
      <main className="lb-auth-form">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lb-auth-card lb-card mx-auto p-7 sm:p-9"
        >
          <h2 className="display-font text-center text-2xl font-bold lb-ink">{mode === 'signin' ? 'Giriş Yap' : 'Üye Ol'}</h2>
          <p className="mt-1.5 text-center text-sm lb-ink-soft">{mode === 'signin' ? 'Radarını aç, fırsatları kaçırma.' : 'Google hesabınla üye ol, portalını aç.'}</p>

          <div className="lb-card-tint mt-6 flex items-start gap-3 rounded-2xl p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--lb-emerald)]" />
            <p className="text-xs leading-5 lb-ink-soft">
              Fırsat Kaçırma Radarı'na <strong className="lb-ink">Google hesabınla</strong> giriş yaparsın. Bu, profilinin güvenli ve doğrulanmış kalmasını sağlar.
            </p>
          </div>

          <div className="mt-6">
            <div className="flex gap-1 rounded-[12px] bg-[var(--lb-surface-tint)] p-1">
              <button type="button" onClick={() => setMode('signin')} className={`flex-1 rounded-[10px] py-2 text-sm font-bold transition ${mode === 'signin' ? 'bg-[var(--lb-surface)] lb-ink shadow-sm' : 'lb-muted'}`}>Giriş Yap</button>
              <button type="button" onClick={() => setMode('signup')} className={`flex-1 rounded-[10px] py-2 text-sm font-bold transition ${mode === 'signup' ? 'bg-[var(--lb-surface)] lb-ink shadow-sm' : 'lb-muted'}`}>Üye Ol</button>
            </div>
            <div className="mt-4 overflow-hidden rounded-[16px]">
              {mode === 'signin' ? <SignIn routing="virtual" /> : <SignUp routing="virtual" />}
            </div>
          </div>

          <p className="mt-6 text-center text-xs lb-muted">
            Giriş yaparak <a href="#" className="lb-link">Kullanım Şartları</a> ve <a href="#" className="lb-link">Gizlilik Politikası</a>'nı kabul edersin.
          </p>
        </motion.div>
      </main>
    </div>
  );
}

