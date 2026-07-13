import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { chatWithAssistant } from '../utils/gemini';

interface Msg { id: string; role: 'user' | 'bot'; text: string; }

const GREETING = "Selam! Ben Fırsat Radarı asistanın 🤖 Burs, staj, hackathon, CV ya da başvuru hakkında soru sorabilirsin. 'Nasıl başlamalıyım?' diye de sorabilirsin.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 'greet', role: 'bot', text: GREETING }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const t = input.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { id: crypto.randomUUID(), role: 'user', text: t }]);
    setInput('');
    setBusy(true);
    try {
      const reply = await chatWithAssistant(t);
      setMsgs((m) => [...m, { id: crypto.randomUUID(), role: 'bot', text: reply || 'Bir sorun oldu, tekrar dener misin?' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Asistanı kapat' : 'Asistanı aç'}
        className="fixed bottom-5 right-5 z-[80] flex h-14 w-14 items-center justify-center rounded-full bg-[#0b3d3f] text-[#b8f23e] shadow-[0_8px_24px_rgba(11,61,63,0.28)] transition hover:scale-105 active:scale-95"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-3.5 w-3.5 animate-ping rounded-full bg-[#b8f23e] opacity-70" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-[#0fa968]" />
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="landing-bright fixed bottom-24 right-5 z-[80] flex h-[70dvh] max-h-[560px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-[24px] border border-[var(--lb-stroke)] shadow-[0_24px_60px_rgba(11,61,63,0.20)]"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <div className="flex items-center justify-between border-b border-[var(--lb-stroke)] bg-[var(--lb-bg-lime-soft)] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lb-emerald)] text-white"><Sparkles className="h-4 w-4" /></div>
                <div className="leading-tight">
                  <p className="display-font text-sm font-bold lb-ink">Fırsat Radarı Asistanı</p>
                  <p className="text-[0.7rem] lb-muted">{busy ? 'Yazıyor…' : 'Online · soru sor'}</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Kapat" className="lb-btn lb-btn-ghost !px-1.5 !py-1.5"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
              {msgs.map((m) => (
                <div key={m.id} className={m.role === 'user' ? 'ml-auto max-w-[82%] rounded-[16px] rounded-br-[6px] bg-[#0b3d3f] px-3.5 py-2.5 text-sm leading-5 text-[#eafce0]' : 'max-w-[82%] rounded-[16px] rounded-bl-[6px] bg-[var(--lb-surface-tint)] px-3.5 py-2.5 text-sm leading-5 lb-ink-soft'}>
                  {m.text}
                </div>
              ))}
              {busy && (
                <div className="flex max-w-[82%] items-center gap-1 rounded-[16px] rounded-bl-[6px] bg-[var(--lb-surface-tint)] px-3.5 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--lb-muted)] [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--lb-muted)] [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--lb-muted)]" />
                </div>
              )}
              <div ref={endRef} />
            </div>
            <form onSubmit={send} className="flex items-center gap-2 border-t border-[var(--lb-stroke)] bg-[var(--lb-surface)] px-3 py-3">
              <input
                className="flex-1 rounded-[14px] border border-[var(--lb-input-border)] bg-[var(--lb-input-bg)] px-3 py-2.5 text-sm lb-ink outline-none focus-visible:border-[var(--lb-input-border-focus)] focus-visible:shadow-[0_0_0_4px_var(--lb-input-focus-ring)]"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Bir soru sor…"
              />
              <button type="submit" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--lb-emerald)] text-white transition hover:scale-105 disabled:opacity-40" disabled={busy || !input.trim()} aria-label="Gönder"><Send className="h-4 w-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}