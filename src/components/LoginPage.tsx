import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Radar, ShieldCheck, Zap } from 'lucide-react';
import { SignIn, SignUp } from '@clerk/clerk-react';
import { useAuth, isClerkConfigured } from '../lib/auth';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

interface LoginPageProps {
  onBack: () => void;
  onAuthed: () => void;
}

const brandTrust = [
  { icon: Zap, text: '2 dakikada başla, profilini oluştur' },
  { icon: ShieldCheck, text: 'Verilerin güvende, şifreli saklanır' },
  { icon: CheckCircle2, text: 'Burs, staj, hackathon — hepsi tek radar' },
];

export default function LoginPage({ onBack, onAuthed }: LoginPageProps) {
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  async function handleGoogle() {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      onAuthed();
    } catch {
      setError('Google ile giriş başarısız. Tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  const year = new Date().getFullYear();

  return (
    <div className="landing-bright lb-auth">
      {/* Brand panel — lime + radar pulse signature */}
      <aside className="lb-auth-brand">
        <div className="absolute right-6 top-1/2 h-44 w-44 -translate-y-1/2 opacity-90">
          <div className="lb-pulse-ring inset-0" />
          <div className="lb-pulse-ring lb-pulse-ring--2 inset-0" />
          <div className="lb-pulse-ring lb-pulse-ring--3 inset-0" />
          <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--lb-surface)] text-[var(--lb-ink)] shadow-[0_8px_24px_rgba(11,61,63,0.18)]">
            <Radar className="h-6 w-6" />
          </div>
        </div>
        <button type="button" onClick={onBack} className="lb-btn lb-btn-ghost relative !px-0">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--lb-surface)] text-[var(--lb-ink)]">
              <Radar className="h-6 w-6" />
            </div>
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
          className="lb-auth-card lb-card p-7 sm:p-9"
        >
          <h2 className="display-font text-2xl font-bold lb-ink">{mode === 'signin' ? 'Giriş Yap' : 'Üye Ol'}</h2>
          <p className="mt-1.5 text-sm lb-ink-soft">{mode === 'signin' ? 'Radarını aç, fırsatları kaçırma.' : 'Google hesabınla üye ol, portalını aç.'}</p>

          <div className="lb-card-tint mt-6 flex items-start gap-3 rounded-2xl p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--lb-emerald)]" />
            <p className="text-xs leading-5 lb-ink-soft">
              Fırsat Kaçırma Radarı'na <strong className="lb-ink">Google hesabınla</strong> giriş yaparsın. Bu, profilinin güvenli ve doğrulanmış kalmasını sağlar.
            </p>
          </div>

          {isClerkConfigured ? (
            <div className="mt-6">
              <div className="flex gap-1 rounded-[12px] bg-[var(--lb-surface-tint)] p-1">
                <button type="button" onClick={() => setMode('signin')} className={`flex-1 rounded-[10px] py-2 text-sm font-bold transition ${mode === 'signin' ? 'bg-[var(--lb-surface)] lb-ink shadow-sm' : 'lb-muted'}`}>Giriş Yap</button>
                <button type="button" onClick={() => setMode('signup')} className={`flex-1 rounded-[10px] py-2 text-sm font-bold transition ${mode === 'signup' ? 'bg-[var(--lb-surface)] lb-ink shadow-sm' : 'lb-muted'}`}>Üye Ol</button>
              </div>
              <div className="mt-4 overflow-hidden rounded-[16px]">
                {mode === 'signin' ? <SignIn routing="virtual" /> : <SignUp routing="virtual" />}
              </div>
            </div>
          ) : (
            <>
              <button type="button" onClick={handleGoogle} className="lb-google-btn mt-6" disabled={busy}>
                <GoogleIcon /> Google ile {mode === 'signin' ? 'giriş yap' : 'üye ol'}
              </button>
              <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="lb-link mt-3 text-xs font-semibold">
                {mode === 'signin' ? 'Hesabın yok mu? Üye ol' : 'Zaten üye misin? Giriş yap'}
              </button>
              <p className="mt-3 text-center text-[0.7rem] lb-muted">Preview modu — Clerk key yapılandırınca gerçek auth aktif olur.</p>
            </>
          )}

          {error && <p className="lb-error mt-4" role="alert">{error}</p>}

          <p className="mt-6 text-center text-xs lb-muted">
            Giriş yaparak <a href="#" className="lb-link">Kullanım Şartları</a> ve <a href="#" className="lb-link">Gizlilik Politikası</a>'nı kabul edersin.
          </p>
        </motion.div>
      </main>
    </div>
  );
}

