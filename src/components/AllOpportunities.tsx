import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarClock,
  Flame,
  GraduationCap,
  Home,
  Loader2,
  Lock,
  Radar,
  Search,
  Sparkles,
  User,
  Rocket,
  Award,
  Briefcase,
  CalendarDays,
} from "lucide-react";
import RadarBrandIcon from './RadarBrandIcon';
import type { Opportunity, StudentProfile } from "../types";
import { useAuth } from "../lib/auth";
import { loadProfile, toStudentProfile, type StudentAppProfile } from "../lib/profileStore";
import { calcFitScore, getDaysRemaining, getUniversitySocialProof } from "../utils/scoring";
import AuthGateModal from "./AuthGateModal";

interface AllOpportunitiesProps {
  opportunities: Opportunity[];
  isSignedIn: boolean;
  savedIds: string[];
  visitedIds: string[];
  onBack: () => void;
  onGoHome: () => void;
  onLogin: () => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onToggleSaveOpportunity: (oppId: string) => void;
  onOpenProfile: () => void;
}

/** Akışta her turda eklenen kart sayısı (LinkedIn benzeri sayfalama). */
const PAGE_SIZE = 6;

/** Üye olmayan kullanıcının görebileceği vitrin kartı sayısı (tümünü göremez). */
const PUBLIC_PREVIEW_LIMIT = 3;

const typeTone: Record<string, string> = {
  burs: "bg-lime-100 text-lime-800 border-lime-200",
  staj: "bg-emerald-100 text-emerald-800 border-emerald-200",
  hackathon: "bg-amber-100 text-amber-800 border-amber-200",
  etkinlik: "bg-rose-100 text-rose-800 border-rose-200",
  yarışma: "bg-violet-100 text-violet-800 border-violet-200",
  sertifika: "bg-sky-100 text-sky-800 border-sky-200",
  akademik: "bg-slate-100 text-slate-800 border-slate-200",
};

const categoryLabel = (c: string) =>
  ({
    burs: "Burs", staj: "Staj", hackathon: "Hackathon", etkinlik: "Etkinlik",
    yarışma: "Yarışma", sertifika: "Sertifika", akademik: "Akademik",
    bootcamp: "Bootcamp",
  }[c] ?? c);

/** Son tarihe kalan güne göre aciliyet rozeti (dashboard ile aynı eşikler). */
const urgencyPill = (days: number): string =>
  days <= 7 ? "lb-pill-coral" : days <= 21 ? "lb-pill-amber" : "lb-pill-emerald";

/** Uyum yüzdesini LinkedIn tarzı bir kademeye çevirir (etiket + renk + izole track). */
function fitTier(score: number): { label: string; color: string; track: string } {
  if (score >= 75) return { label: "Güçlü uyum", color: "var(--lb-emerald)", track: "rgba(15,169,104,0.16)" };
  if (score >= 50) return { label: "İyi uyum", color: "var(--lb-emerald)", track: "rgba(15,169,104,0.12)" };
  if (score >= 25) return { label: "Kısmi uyum", color: "var(--lb-warning)", track: "rgba(245,165,36,0.18)" };
  return { label: "Düşük uyum", color: "var(--lb-danger)", track: "rgba(239,83,80,0.16)" };
}

/** Kart içi uyum göstergesi — LinkedIn "profiliniz bu ilanla eşleşiyor" bandına benzer. */
function MatchMeter({ score }: { score: number }) {
  const tier = fitTier(score);
  return (
    <div className="rounded-xl border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] px-3 py-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: tier.color }}>
          <Radar className="h-3.5 w-3.5" /> {tier.label}
        </span>
        <span className="text-xs font-extrabold lb-ink">%{score}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: tier.track }}>
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.max(4, score)}%`, background: tier.color }}
        />
      </div>
    </div>
  );
}

function LogoPlaceholder({ name, className }: { name: string; className?: string }) {
  const initial = name.charAt(0).toLocaleUpperCase("tr") || "?";
  return (
    <div
      className={"flex items-center justify-center rounded-xl bg-gradient-to-br from-[var(--lb-bg-lime)] to-[var(--lb-emerald)] text-[var(--lb-ink)] font-bold " + (className ?? "")}
      aria-label={name}
    >
      {initial}
    </div>
  );
}

/** Akış yüklenirken gösterilen iskelet kart. */
function SkeletonCard() {
  return (
    <div className="lb-card p-5" aria-hidden="true">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-[var(--lb-surface-tint)]" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="h-3 w-24 animate-pulse rounded-full bg-[var(--lb-surface-tint)]" />
          <div className="h-4 w-3/4 animate-pulse rounded-full bg-[var(--lb-surface-tint)]" />
          <div className="h-3 w-full animate-pulse rounded-full bg-[var(--lb-surface-tint)]" />
          <div className="h-3 w-2/3 animate-pulse rounded-full bg-[var(--lb-surface-tint)]" />
        </div>
      </div>
    </div>
  );
}

export default function AllOpportunities({
  opportunities, isSignedIn, savedIds, visitedIds, onBack, onGoHome, onLogin,
  onViewOpportunity, onToggleSaveOpportunity, onOpenProfile,
}: AllOpportunitiesProps) {
  const { user } = useAuth();
  const memberProfile = useMemo<StudentAppProfile | null>(
    () => (isSignedIn && user?.email ? loadProfile(user.email) : null),
    [isSignedIn, user?.email]
  );
  // Skorlama motoru StudentProfile bekler; StudentAppProfile'ı canonical tipe çevir.
  const scoringProfile = useMemo(() => toStudentProfile(memberProfile), [memberProfile]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | Opportunity["category"] | "bootcamp" | "etkinlik">("all");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Erişim penceresi: null = kapalı.
  const [gate, setGate] = useState<{ opp: Opportunity | null } | null>(null);

  /** Detay üyeye özel — üye değilse pencere çıkar, detay açılmaz. */
  const requestViewOpportunity = (opportunity: Opportunity) => {
    if (!isSignedIn) {
      setGate({ opp: opportunity });
      return;
    }
    onViewOpportunity(opportunity);
  };

  /** Kaydetme de üyeye özel — aksi halde kayıt anonim localStorage'a yazılırdı. */
  const requestToggleSave = (opportunity: Opportunity) => {
    if (!isSignedIn) {
      setGate({ opp: opportunity });
      return;
    }
    onToggleSaveOpportunity(opportunity.id);
  };

  const activeOpportunities = useMemo(
    () => opportunities.filter((o) => o.isActive !== false),
    [opportunities]
  );

  const feedOpportunities = useMemo(() => {
    let list = activeOpportunities;
    if (filter !== "all") {
      if (filter === "bootcamp") {
        list = list.filter((o) => o.category === "sertifika" || /bootcamp/i.test(o.title));
      } else if (filter === "etkinlik") {
        list = list.filter((o) => o.category === "yarışma" || o.category === "akademik");
      } else {
        list = list.filter((o) => o.category === filter);
      }
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((o) =>
        o.title.toLowerCase().includes(q) ||
        o.company.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => b.careerImpact - a.careerImpact);
  }, [activeOpportunities, filter, search]);

  /* ── Sonsuz kaydırma ── */
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Filtre/arama değişince akışı başa sar.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filter, search]);

  // Üye olmayan sonsuz kaydırmayı tetikleyemez: yalnızca vitrin kartlarını görür.
  const hasMore = isSignedIn && visibleCount < feedOpportunities.length;

  const loadMore = useCallback(() => {
    setIsLoadingMore(true);
    // Kısa gecikme: iskelet kartlar görünür olsun, tek scroll'da tüm sayfa tükenmesin.
    window.setTimeout(() => {
      setVisibleCount((c) => Math.min(c + PAGE_SIZE, feedOpportunities.length));
      setIsLoadingMore(false);
    }, 400);
  }, [feedOpportunities.length]);

  useEffect(() => {
    if (!hasMore || isLoadingMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadMore]);

  const visibleOpportunities = feedOpportunities.slice(
    0,
    isSignedIn ? visibleCount : PUBLIC_PREVIEW_LIMIT
  );
  const hiddenCount = feedOpportunities.length - visibleOpportunities.length;

  /* ── Sağ sidebar verileri ── */
  const trendOpportunities = useMemo(
    () => [...activeOpportunities].sort((a, b) => b.careerImpact - a.careerImpact).slice(0, 3),
    [activeOpportunities]
  );

  const upcomingDeadlines = useMemo(
    () =>
      activeOpportunities
        .map((o) => ({ opp: o, days: getDaysRemaining(o.deadline) }))
        .filter((x) => x.days >= 0)
        .sort((a, b) => a.days - b.days)
        .slice(0, 3),
    [activeOpportunities]
  );

  const radarSuggestions = useMemo(() => {
    if (!scoringProfile) return [];
    return activeOpportunities
      .map((o) => ({ opp: o, fit: calcFitScore(scoringProfile, o) }))
      .filter((x) => x.fit >= 50)
      .sort((a, b) => b.fit - a.fit)
      .slice(0, 3);
  }, [activeOpportunities, scoringProfile]);

  const categoryOptions: Array<"all" | Opportunity["category"] | "bootcamp" | "etkinlik"> =
    ["all", "staj", "burs", "hackathon", "bootcamp", "etkinlik"];

  const profileName = memberProfile?.fullName || user?.fullName || "Öğrenci";
  const profileUniversity = memberProfile?.university || "Üniversite bilgisi ekle";
  const profileDepartment = memberProfile?.department || "Bölüm bilgisi ekle";
  const profileBio =
    memberProfile?.bio ||
    (memberProfile?.careerGoal
      ? memberProfile.careerGoal + " alanında kariyer hedefleyen öğrenci."
      : "Profilini tamamla, sana özel fırsatları gör.");

  /* ── Paylaşılan bloklar ── */
  const profileCardBody = (
    <>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <User className="h-8 w-8" />
          )}
        </div>
        <h2 className="mt-3 display-font text-base font-bold lb-ink">{profileName}</h2>
        <p className="text-xs font-semibold lb-muted">{profileDepartment}</p>
        <p className="text-xs font-semibold lb-muted">{profileUniversity}</p>
        <p className="mt-3 text-xs leading-5 lb-ink-soft">{profileBio}</p>
        <button
          type="button"
          onClick={onOpenProfile}
          className="lb-btn lb-btn-outline mt-4 w-full !py-2 text-xs"
        >
          Profili Düzenle
        </button>
      </div>
      <div className="mt-5 border-t border-[var(--lb-stroke)] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="lb-muted">Keşfedilen</span>
          <span className="font-bold lb-ink">{visitedIds.length}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="lb-muted">Kaydedilen</span>
          <span className="font-bold lb-ink">{savedIds.length}</span>
        </div>
      </div>
    </>
  );

  const sidebarBody = (
    <>
      {/* Trend fırsatlar */}
      <div className="lb-card p-5">
        <h3 className="display-font flex items-center gap-1.5 text-sm font-bold lb-ink">
          <Flame className="h-4 w-4 text-[var(--lb-emerald)]" /> Trend Fırsatlar
        </h3>
        <ul className="mt-3 space-y-3">
          {trendOpportunities.map((opp) => (
            <li key={opp.id}>
              <button
                type="button"
                onClick={() => requestViewOpportunity(opp)}
                className="group flex w-full items-start gap-2.5 text-left"
              >
                <LogoPlaceholder name={opp.company} className="h-8 w-8 shrink-0 text-xs" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold lb-ink group-hover:text-[var(--lb-emerald)]">
                    {opp.title}
                  </span>
                  <span className="block truncate text-[0.7rem] font-semibold lb-muted">
                    {opp.company} · Etki {opp.careerImpact}/10
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Yaklaşan son başvuru tarihleri */}
      <div className="lb-card p-5">
        <h3 className="display-font flex items-center gap-1.5 text-sm font-bold lb-ink">
          <CalendarClock className="h-4 w-4 text-[var(--lb-emerald)]" /> Yaklaşan Son Tarihler
        </h3>
        <ul className="mt-3 space-y-3">
          {upcomingDeadlines.map(({ opp, days }) => (
            <li key={opp.id}>
              <button
                type="button"
                onClick={() => requestViewOpportunity(opp)}
                className="group w-full text-left"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold lb-ink group-hover:text-[var(--lb-emerald)]">
                    {opp.title}
                  </span>
                  <span className={"lb-pill shrink-0 " + urgencyPill(days)}>
                    {days === 0 ? "Bugün" : days + " gün"}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[0.7rem] font-semibold lb-muted">
                  {opp.deadline}
                </span>
              </button>
            </li>
          ))}
          {upcomingDeadlines.length === 0 && (
            <li className="text-xs lb-muted">Yaklaşan son tarih yok.</li>
          )}
        </ul>
      </div>

      {/* Radar AI önerileri */}
      <div className="lb-card-tint rounded-[20px] p-5">
        <h3 className="display-font flex items-center gap-1.5 text-sm font-bold lb-ink">
          <Sparkles className="h-4 w-4 text-[var(--lb-emerald)]" /> Radar AI Önerileri
        </h3>
        {radarSuggestions.length > 0 ? (
          <ul className="mt-3 space-y-2.5">
            {radarSuggestions.map(({ opp, fit }) => (
              <li key={opp.id}>
                <button
                  type="button"
                  onClick={() => requestViewOpportunity(opp)}
                  className="group flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold lb-ink group-hover:text-[var(--lb-emerald)]">
                      {opp.title}
                    </span>
                    <span className="block truncate text-[0.7rem] font-semibold lb-muted">
                      {categoryLabel(opp.category)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-extrabold" style={{ color: fitTier(fit).color }}>%{fit}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="mt-2 text-xs leading-5 lb-ink-soft">
              {isSignedIn
                ? "Profilini güncelleyerek sana özel uyum yüzdesini artırabilir ve son başvuru tarihlerini kaçırmazsın."
                : "Giriş yap, Radar AI senin profiline en uygun fırsatları sıralasın."}
            </p>
            <button
              type="button"
              onClick={isSignedIn ? onOpenProfile : onLogin}
              className="lb-btn lb-btn-primary mt-4 w-full !py-2 text-xs"
            >
              {isSignedIn ? "Profili Tamamla" : "Giriş Yap"}
            </button>
          </>
        )}
      </div>
    </>
  );

  return (
    <div className="landing-bright min-h-[100dvh]">
      <header className="sticky top-0 z-50 border-b border-[var(--lb-stroke)] bg-[rgba(247,250,244,0.88)] backdrop-blur-xl">
        <div className="lb-shell flex min-h-[64px] items-center justify-between gap-4 py-3">
          <button type="button" onClick={onBack} className="lb-btn lb-btn-outline !px-3">
            <ArrowLeft className="h-4 w-4" /> Geri
          </button>
          <h1 className="display-font text-lg font-bold tracking-tight lb-ink">Tüm Fırsatlar</h1>
          <button type="button" onClick={onGoHome} className="lb-btn lb-btn-outline !px-3" aria-label="Ana Sayfa">
            <Home className="h-4 w-4" /> <span className="hidden sm:inline">Ana Sayfa</span>
          </button>
        </div>
      </header>

      <main className="lb-shell py-6 sm:py-8">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[280px_1fr_260px] lg:items-start">
          {/* SOL: profil */}
          <aside className="lg:sticky lg:top-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lb-card p-5"
            >
              {profileCardBody}
            </motion.div>
          </aside>

          {/* ORTA: sonsuz kaydırmalı akış */}
          <section>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lb-card mb-4 flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center relative z-30"
            >
              <div ref={searchContainerRef} className="relative flex-1 z-40">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onClick={() => setShowSuggestions(true)}
                  placeholder="Fırsat, kurum veya anahtar kelime ara..."
                  aria-label="Fırsat ara"
                  className="field-input !min-h-[2.75rem] w-full !py-2 pl-9 !text-slate-900"
                />
                {showSuggestions && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-xl border border-[var(--lb-stroke)] bg-white p-2 shadow-xl animate-in fade-in slide-in-from-top-1 duration-200">
                    <p className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Navigasyon Başlıkları</p>
                    <div className="grid grid-cols-1 gap-0.5">
                      {[
                        { key: "hackathon", label: "Hackathonlar", icon: Rocket },
                        { key: "burs", label: "Burslar", icon: Award },
                        { key: "staj", label: "Stajlar", icon: Briefcase },
                        { key: "bootcamp", label: "Bootcamp'ler", icon: Flame },
                        { key: "etkinlik", label: "Etkinlikler", icon: CalendarDays },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setFilter(item.key as any);
                            setSearch("");
                            setShowSuggestions(false);
                          }}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:text-black transition hover:bg-slate-100 cursor-pointer"
                        >
                          <item.icon className="h-4 w-4 text-slate-500" />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as typeof filter)}
                aria-label="Kategoriye göre filtrele"
                className="field-select !min-h-[2.75rem] !py-2 sm:w-52 !text-slate-900"
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "Tüm kategoriler" : categoryLabel(c)}
                  </option>
                ))}
              </select>
            </motion.div>

            {!isSignedIn && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="lb-card mb-5 p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full">
                  <RadarBrandIcon className="h-12 w-12 rounded-full" />
                </div>
                <h3 className="mt-3 display-font text-lg font-bold lb-ink">Fırsatları görmek için giriş yap</h3>
                <p className="mt-2 text-sm lb-ink-soft">
                  Tüm fırsatları keşfetmek, kaydetmek ve sana özel uyum skorlarını görmek için üye ol.
                </p>
                <button type="button" onClick={onLogin} className="lb-btn lb-btn-primary mt-4">
                  Giriş Yap / Kaydol <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            <div className="space-y-4">
              {visibleOpportunities.map((opportunity, idx) => {
                const fitScore = scoringProfile ? calcFitScore(scoringProfile, opportunity) : null;
                const isSaved = savedIds.includes(opportunity.id);
                const days = getDaysRemaining(opportunity.deadline);
                return (
                  <motion.article
                    key={opportunity.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: (idx % PAGE_SIZE) * 0.05 }}
                    className="lb-card group p-5 transition hover:border-[var(--lb-emerald)] hover:shadow-[var(--lb-shadow-lg)]"
                  >
                    <div className="flex items-start gap-4">
                      <LogoPlaceholder name={opportunity.company} className="h-12 w-12 shrink-0 text-lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={"rounded-full border px-2.5 py-0.5 text-[0.7rem] font-bold " + (typeTone[opportunity.category] ?? "bg-slate-100 text-slate-800 border-slate-200")}>
                            {categoryLabel(opportunity.category)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[0.7rem] font-bold lb-muted">
                            <CalendarClock className="h-3 w-3" />
                            {opportunity.deadline}
                            {days >= 0 && <span className="lb-muted">· {days === 0 ? "bugün" : days + " gün"}</span>}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-extrabold leading-snug lb-ink">{opportunity.title}</h3>
                        <p className="text-xs font-semibold lb-muted">{opportunity.company}</p>
                        <p className="mt-2 line-clamp-2 text-sm leading-5 lb-ink-soft">{opportunity.summary ?? opportunity.description}</p>

                        {fitScore !== null ? (
                          <div className="mt-3">
                            <MatchMeter score={fitScore} />
                          </div>
                        ) : isSignedIn ? (
                          <button
                            type="button"
                            onClick={onOpenProfile}
                            className="mt-3 flex w-full items-center justify-between rounded-xl border border-dashed border-[var(--lb-stroke-strong)] bg-[var(--lb-surface-tint)] px-3 py-2.5 text-left transition hover:border-[var(--lb-emerald)]"
                          >
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold lb-muted">
                              <Radar className="h-3.5 w-3.5" /> Sana özel uyum yüzdesini gör
                            </span>
                            <span className="text-xs font-bold text-[var(--lb-emerald)]">Profili tamamla</span>
                          </button>
                        ) : null}

                        <div className="mt-3 flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => requestViewOpportunity(opportunity)}
                            className="lb-btn lb-btn-primary flex-1 !py-2 text-sm"
                          >
                            Detayları Gör <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => requestToggleSave(opportunity)}
                            className={"lb-btn !px-3 !py-2 " + (isSaved ? "lb-btn-primary" : "lb-btn-outline")}
                            aria-pressed={isSaved}
                            aria-label={isSaved ? "Kaydedildi" : "Kaydet"}
                            title={isSaved ? "Kaydedildi" : "Kaydet"}
                          >
                            <Bookmark className={"h-4 w-4 " + (isSaved ? "fill-current" : "")} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}

              {isLoadingMore && (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              )}
            </div>

            {/* Üye olmayan: vitrin bitti, geri kalan fırsatlar kilitli */}
            {!isSignedIn && hiddenCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="lb-card-tint mt-4 rounded-[20px] p-7 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--lb-bg-lime)] text-[var(--lb-ink)]">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="mt-3 display-font text-lg font-bold lb-ink">
                  +{hiddenCount} fırsat daha seni bekliyor
                </h3>
                <p className="mt-2 text-sm leading-6 lb-ink-soft">
                  Akışın tamamını kaydırmak, fırsatları kaydetmek ve sana özel Radar AI uyum
                  yüzdeni görmek için üye ol.
                </p>
                <button type="button" onClick={onLogin} className="lb-btn lb-btn-primary mt-5">
                  Giriş Yap / Kaydol <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            {/* Sonsuz kaydırma tetikleyicisi */}
            {hasMore && (
              <div ref={sentinelRef} className="flex justify-center py-8">
                <span className="inline-flex items-center gap-2 text-xs font-semibold lb-muted">
                  <Loader2 className="h-4 w-4 animate-spin" /> Daha fazla fırsat yükleniyor...
                </span>
              </div>
            )}

            {isSignedIn && !hasMore && feedOpportunities.length > 0 && (
              <p className="py-8 text-center text-xs font-semibold lb-muted">
                Akışın sonuna geldin · {feedOpportunities.length} fırsat
              </p>
            )}

            {feedOpportunities.length === 0 && (
              <div className="lb-card mt-4 p-8 text-center">
                <p className="text-sm font-semibold lb-ink">Aranan kriterlere uygun fırsat bulunamadı.</p>
                <p className="mt-1 text-xs lb-muted">Filtreyi veya arama kelimesini değiştir.</p>
              </div>
            )}
          </section>

          {/* SAĞ: trend / son tarihler / Radar AI */}
          <aside className="lg:sticky lg:top-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex flex-col gap-4"
            >
              {sidebarBody}
            </motion.div>
          </aside>
        </div>
      </main>

      {/* Üye olmayan detay/kaydet istediğinde çıkan erişim penceresi */}
      <AuthGateModal
        open={gate !== null}
        opportunityTitle={gate?.opp?.title ?? null}
        onClose={() => setGate(null)}
        onLogin={() => {
          setGate(null);
          onLogin();
        }}
      />
    </div>
  );
}
