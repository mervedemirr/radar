import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ArrowRight, X } from 'lucide-react';

interface AuthGateModalProps {
  open: boolean;
  /** Kilitlenen fırsatın başlığı — pencerede bağlam vermek için. */
  opportunityTitle?: string | null;
  onClose: () => void;
  /** Giriş / kayıt sayfasına götürür. */
  onLogin: () => void;
}

/**
 * Üye olmayan kullanıcı bir fırsatın detayına tıkladığında çıkan erişim penceresi.
 * Landing Page ve "Tüm Fırsatlar" akışı bu bileşeni paylaşır.
 */
export default function AuthGateModal({ open, opportunityTitle, onClose, onLogin }: AuthGateModalProps) {
  // ESC ile kapat + modal açıkken arka planı kilitle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(11,61,63,0.45)] p-4 backdrop-blur-sm"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="lb-card relative w-full max-w-md p-7 text-center"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-gate-title"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-[var(--lb-muted)] transition hover:bg-[var(--lb-surface-tint)] hover:text-[var(--lb-ink)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto relative flex h-16 w-16 items-center justify-center">
              <span className="lb-pulse-ring inset-0" />
              <span className="lb-pulse-ring lb-pulse-ring--2 inset-0" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
                <Lock className="h-7 w-7" />
              </span>
            </div>

            <span className="lb-pill lb-pill-neutral mt-5">Erişim kapalı</span>

            <h2 id="auth-gate-title" className="display-font mt-3 text-xl font-bold lb-ink lb-text-balance">
              Fırsat detayını görmek için üye ol
            </h2>

            {opportunityTitle && (
              <p className="mt-2 line-clamp-2 text-sm font-bold text-[var(--lb-emerald)]">{opportunityTitle}</p>
            )}

            <p className="mt-3 text-sm leading-6 lb-ink-soft">
              Fırsatın son başvuru tarihini, gerekli belgeleri ve sana özel Radar AI uyum
              yüzdeni görmek için üyelik gerekiyor. Üyelik ücretsiz — bu bir başvuru değil,
              erişim kapısı.
            </p>

            <button type="button" onClick={onLogin} className="lb-btn lb-btn-primary mt-6 w-full">
              Giriş Yap / Kaydol <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="lb-btn lb-btn-ghost mt-2 w-full !py-2 text-xs"
            >
              Şimdi değil
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
