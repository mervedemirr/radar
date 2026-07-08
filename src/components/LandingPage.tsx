import { useMemo } from 'react';
import { motion } from 'motion/react';
import type { Opportunity } from '../types';
import { AGENT_SNAPSHOTS, PLATFORM_SOURCES } from '../data/platform';
import { calculateRisk, getDaysRemaining } from '../utils/scoring';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  CirclePlay,
  Clock3,
  Cpu,
  Radar,
  Sparkles,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  opportunities: Opportunity[];
  onStartOnboarding: () => void;
  onViewOpportunity: (opp: Opportunity) => void;
  onViewAdmin: () => void;
  onGoToDashboard: () => void;
  hasProfile: boolean;
}

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.24 },
  transition: { duration: 0.55, ease: 'easeOut' as const },
};

const navLinks = ['Urunler', 'Fiyatlama', 'Cozumler', 'Demo', 'Kaynaklar'];

export default function LandingPage({
  opportunities,
  onStartOnboarding,
  onViewOpportunity,
  onViewAdmin,
  onGoToDashboard,
  hasProfile,
}: LandingPageProps) {
  const primaryCtaLabel = hasProfile ? 'Panele gec' : 'Ucretsiz basla';

  const urgentOpps = useMemo(
    () =>
      [...opportunities]
        .filter((opportunity) => getDaysRemaining(opportunity.deadline) >= 0)
        .sort((a, b) => getDaysRemaining(a.deadline) - getDaysRemaining(b.deadline))
        .slice(0, 3),
    [opportunities],
  );

  const featuredOpps = useMemo(
    () => [...opportunities].sort((a, b) => b.careerImpact - a.careerImpact).slice(0, 4),
    [opportunities],
  );

  const topOpportunity = urgentOpps[0] ?? featuredOpps[0] ?? null;

  const heroStats = [
    { label: 'Aktif firsat', value: String(opportunities.length) },
    { label: 'Acil deadline', value: String(urgentOpps.length) },
    { label: 'Kaynak', value: String(PLATFORM_SOURCES.length) },
  ];

  const leadItems = [
    {
      title: 'Sicak firsatlari one cikar',
      body: 'Deadline, belge ve uygunluk sinyallerini ilk satirdan anlatan bir akis.',
    },
    {
      title: 'Gorevleri kuyruga al',
      body: 'Basvuru, kaydetme ve hazirlama durumlari tek bakista takip edilir.',
    },
    {
      title: 'Kurucu sinyalini ayri tut',
      body: 'Kaynak sagligi, agent durumu ve veri akisi karar ekranina karismadan gorunur.',
    },
  ];

  const valueCards = [
    {
      title: 'Akilli siralama',
      body: 'Fit, risk ve kariyer etkisi tek mantikta bulusur. Kullanici neye once bakacagini hemen anlar.',
      icon: Radar,
    },
    {
      title: 'Belge odagi',
      body: 'CV, transkript ve portfoy gibi eksikler landing sayfasinda bile net anlatilir.',
      icon: BriefcaseBusiness,
    },
    {
      title: 'Arka plan gorselligi',
      body: 'Kaynak sagligi, agent calisma hizi ve sync ritmi güven veren panellerde sunulur.',
      icon: ShieldCheck,
    },
  ];

  const plans = [
    {
      name: 'Baslangic',
      price: 'Ucretsiz',
      details: 'Tek profil ve temel firsat akisi.',
      features: ['Profil olusturma', 'Temel siralama', '3 kaydedilen firsat'],
    },
    {
      name: 'Pro',
      price: '149 TL',
      details: 'Daha hizli karar ve daha fazla sinyal.',
      features: ['Canli risk sinyali', 'Belge kontrolu', 'Oncelik kuyrugu'],
    },
    {
      name: 'Team',
      price: '499 TL',
      details: 'Topluluklar ve kariyer ofisleri icin.',
      features: ['Toplu izleme', 'Kaynak sagligi', 'Paylasilan paneller'],
    },
    {
      name: 'Campus',
      price: 'Ozel',
      details: 'Kurumlar icin yayin ve sync omurgasi.',
      features: ['API entegrasyonu', 'Kurucu paneli', 'Rol bazli erisim'],
    },
  ];

  const faqItems = [
    {
      question: 'Neden bu sayfa klasik SaaS tasarimindan daha farkli?',
      answer: 'Cunku bu urun, sadece ozellik satmiyor; karari hizlandiriyor. Zendesk referansi gibi once guven veren, sonra da urunun calisma sekline dair net ekranlar gosteren bir akisa ihtiyaci var.',
    },
    {
      question: 'Landing sayfada neden bu kadar cok ekran var?',
      answer: 'Satin alma yerine ikna etmek icin. Hero, proof, feature ve pricing bloklari ayni ritimde ilerleyince urun daha ciddi ve tamamlanmis hissediyor.',
    },
    {
      question: 'Kurucu ve ogrenci tarafi nasil ayriliyor?',
      answer: 'Ogrenci tarafi firsat ve aksiyon uzerine, kurucu tarafi ise kaynak sagligi ve sync uzerine kurulu.',
    },
    {
      question: 'Bu tasarim mobilde bozulur mu?',
      answer: 'Hayir. Hero, listeler ve pricing bloklari tek kolon akisa duser; kritik CTA’lar hep gorunur kalir.',
    },
  ];

  const getRiskTone = (level: string) => {
    if (level === 'Kritik') return 'status-critical';
    if (level === 'Yuksek' || level === 'Yüksek') return 'status-warning';
    if (level === 'Orta') return 'status-info';
    return 'status-safe';
  };

  const getCategoryTone = (category: string) => {
    if (category === 'burs') return 'status-safe';
    if (category === 'hackathon' || category === 'yarışma' || category === 'yarisma') return 'status-warning';
    if (category === 'akademik') return 'status-critical';
    return 'status-info';
  };

  return (
    <div className="landing-shell min-h-[100dvh] overflow-hidden bg-[#f4e7d4] text-[#113b38]">
      <header className="sticky top-0 z-50 border-b border-[#d8c8b1]/80 bg-[rgba(244,231,212,0.92)] backdrop-blur-xl">
        <div className="section-shell flex min-h-[72px] items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[18px] bg-[#113b38] text-[#f4e7d4]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <p className="display-font text-base font-bold tracking-tight text-[#113b38]">Firsat Kacirma Radari</p>
              <p className="text-xs font-semibold text-[#5b6f6a]">Student opportunity operating system</p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <a key={link} href="#" className="text-[13px] font-semibold text-[#48635e] transition hover:text-[#113b38]">
                {link}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onViewAdmin}
              className="hidden rounded-[var(--radar-radius-btn)] border border-[#113b38]/15 bg-transparent px-4 py-2 text-xs font-semibold text-[#113b38] transition hover:border-[#113b38]/25 hover:bg-[#f8efe2] sm:inline-flex"
            >
              Kurucu paneli
            </button>
            <button
              type="button"
              onClick={hasProfile ? onGoToDashboard : onStartOnboarding}
              className="inline-flex items-center gap-2 rounded-[var(--radar-radius-btn)] bg-[#113b38] px-4 py-2 text-xs font-semibold text-[#f4e7d4] transition hover:bg-[#0c2f2d]"
            >
              Ucretsiz dene
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="section-shell grid gap-10 py-10 lg:grid-cols-[1fr_0.98fr] lg:items-center lg:py-16">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-8">
            <span className="eyebrow border-[#cbb596] bg-[rgba(17,59,56,0.06)] text-[#113b38]">
              <Sparkles className="h-3.5 w-3.5" />
              Ogrenci ve kurucu icin tek karar dili
            </span>

            <div className="space-y-4">
              <h1 className="display-font max-w-3xl text-balance text-5xl font-extrabold leading-[0.9] tracking-[-0.065em] text-[#113b38] sm:text-6xl lg:text-[5.25rem]">
                Daha az arama,
                <br />
                daha cok dogru basvuru.
              </h1>
              <p className="max-w-xl text-balance text-base leading-7 text-[#4f655f] sm:text-lg">
                Profilini, son tarihi ve eksik belgeleri tek ekranda birlestir. Burs, staj ve hackathon firsatlari
                en net sekilde onceliklenir.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={hasProfile ? onGoToDashboard : onStartOnboarding}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] bg-[#113b38] px-6 py-3 text-sm font-semibold text-[#f4e7d4] transition hover:bg-[#0b2d2b]"
              >
                {primaryCtaLabel}
                <Sparkles className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onViewAdmin}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] border border-[#113b38]/20 bg-[#f8efe2] px-6 py-3 text-sm font-semibold text-[#113b38] transition hover:bg-white"
              >
                Kurucu paneli
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {heroStats.map((stat) => (
                <div key={stat.label} className="rounded-[28px] border border-[#d5c4ab] bg-[#fbf6ec] p-4">
                  <p className="display-font text-3xl font-bold tracking-tight text-[#113b38]">{stat.value}</p>
                  <p className="mt-2 text-sm font-bold text-[#113b38]">{stat.label}</p>
                  <p className="mt-1 text-sm leading-6 text-[#61706a]">
                    {stat.label === 'Aktif firsat'
                      ? 'Kampus akisi ve kurucu paneli ayni kaynaktan beslenir.'
                      : stat.label === 'Acil deadline'
                        ? 'Bugun aksiyon gerektiren ilanlar ilk blokta gorunur.'
                        : 'Kaynak sagligi ve sync ritmi tek duzende listelenir.'}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72 }}
            className="relative"
          >
            <article className="relative overflow-hidden rounded-[38px] border border-[#d4c3aa] bg-[#fbf1e2] p-4 shadow-[0_32px_80px_rgba(28,49,45,0.08)]">
              <div className="absolute inset-0">
                <div className="absolute -right-10 top-8 h-40 w-40 rounded-full bg-[#e6c6a3]" />
                <div className="absolute left-8 top-18 h-16 w-16 rounded-full bg-[#f1ddc1]" />
                <div className="absolute bottom-7 right-8 h-20 w-20 rounded-full bg-[#e9ceb1]" />
              </div>

              <div className="relative flex items-center justify-between gap-3 border-b border-[#d7c6ad] pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6c7a74]">Radar board</p>
                  <p className="mt-1 text-sm font-semibold text-[#113b38]">Live opportunity console</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#113b38]/15 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#113b38]">
                  <span className="h-2 w-2 rounded-full bg-[#2bb978]" />
                  Live
                </span>
              </div>

              <div className="relative mt-4 grid gap-4 lg:grid-cols-[0.78fr_1.22fr]">
                <aside className="rounded-[28px] bg-[#113b38] p-4 text-[#f6ead8]">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Menu</p>
                    <BarChart3 className="h-4 w-4 text-[#a0d6c6]" />
                  </div>

                  <div className="mt-4 space-y-3">
                    {['Overview', 'Applications', 'Risk', 'Sources'].map((item, index) => (
                      <div
                        key={item}
                        className={`rounded-[18px] px-3 py-3 text-sm font-semibold ${
                          index === 0 ? 'bg-white/12 text-white' : 'bg-white/4 text-white/70'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-[24px] bg-white/8 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">Today</p>
                    <div className="mt-3 flex items-end gap-2">
                      {[36, 48, 30, 56, 42, 64].map((height, index) => (
                        <div
                          key={height}
                          className={`w-full rounded-t-full ${index === 5 ? 'bg-[#f4e7d4]' : 'bg-[#75c9b2]'}`}
                          style={{ height: `${height}px` }}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-5 text-white/72">
                      Firsat yogunlugu bugun ogeye dogru artiyor.
                    </p>
                  </div>
                </aside>

                <div className="grid gap-4">
                  <div className="rounded-[28px] bg-[#fff8ee] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6b7a74]">
                          Bugunun odagi
                        </p>
                        <h2 className="display-font mt-2 text-2xl font-bold tracking-tight text-[#113b38]">
                          {topOpportunity ? topOpportunity.title : 'Aksiyon kuyrugu'}
                        </h2>
                      </div>
                      <span className="meta-pill border-[#d4c3aa] bg-[#f9f1e4] text-[#113b38]">
                        {topOpportunity ? getDaysRemaining(topOpportunity.deadline) : 0} gun
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-[20px] border border-[#d9c8af] bg-white p-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b7a74]">Fit</p>
                        <p className="mt-2 text-2xl font-extrabold text-[#113b38]">
                          {topOpportunity ? `${Math.min(98, 62 + topOpportunity.careerImpact)}%` : '84%'}
                        </p>
                      </div>
                      <div className="rounded-[20px] border border-[#d9c8af] bg-white p-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b7a74]">Risk</p>
                        <p className="mt-2 text-2xl font-extrabold text-[#113b38]">
                          {topOpportunity ? calculateRisk(topOpportunity.deadline).level : 'Orta'}
                        </p>
                      </div>
                      <div className="rounded-[20px] border border-[#d9c8af] bg-white p-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b7a74]">Etki</p>
                        <p className="mt-2 text-2xl font-extrabold text-[#113b38]">{topOpportunity?.careerImpact ?? 9}/10</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-[24px] bg-[#113b38] p-4 text-[#f6ead8]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/58">Oncelik kuyruğu</p>
                          <p className="mt-1 text-sm font-semibold text-white">Bugun secilecek 3 firsat</p>
                        </div>
                        <Activity className="h-5 w-5 text-[#a2d9c7]" />
                      </div>
                      <div className="mt-4 space-y-2">
                        {urgentOpps.length > 0 ? (
                          urgentOpps.map((opportunity) => {
                            const risk = calculateRisk(opportunity.deadline);
                            return (
                              <div
                                key={opportunity.id}
                                className="flex items-center justify-between gap-3 rounded-[18px] bg-white/10 px-3 py-3"
                              >
                                <div>
                                  <p className="text-sm font-bold text-white">{opportunity.title}</p>
                                  <p className="mt-1 text-xs text-white/70">{opportunity.company}</p>
                                </div>
                                <span className={`status-pill ${getRiskTone(risk.level)}`}>{risk.level}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="rounded-[18px] bg-white/10 px-3 py-3 text-sm text-white/75">
                            Su an acil firsat yok. Dashboard yine de sonraki adimlari hazir tutuyor.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-[28px] bg-[#fff8ee] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6b7a74]">Belge uyumu</p>
                      <div className="mt-3 space-y-3">
                        {[
                          { label: 'CV', value: 'Hazir', tone: 'status-safe' },
                          { label: 'Transkript', value: 'Eksik', tone: 'status-warning' },
                          { label: 'Portfoy', value: 'Opsiyonel', tone: 'status-info' },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between rounded-[18px] bg-white px-3 py-3">
                            <p className="text-sm font-semibold text-[#113b38]">{item.label}</p>
                            <span className={`status-pill ${item.tone}`}>{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[28px] bg-[#fff8ee] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6b7a74]">Kaynak sagligi</p>
                      <div className="mt-3 space-y-3">
                        {PLATFORM_SOURCES.slice(0, 3).map((source) => (
                          <div key={source.id} className="flex items-center justify-between rounded-[18px] bg-white px-3 py-3">
                            <div>
                              <p className="text-sm font-semibold text-[#113b38]">{source.name}</p>
                              <p className="mt-1 text-xs text-[#64716c]">{source.cadence}</p>
                            </div>
                            <span className={`status-pill ${source.status === 'healthy' ? 'status-safe' : source.status === 'degraded' ? 'status-warning' : 'status-critical'}`}>
                              {source.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </motion.div>
        </section>

        <section className="border-y border-[#dccaaf] bg-[#f8f4ec] py-12 lg:py-16">
          <motion.div {...reveal} className="section-shell grid gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:items-center">
            <div className="space-y-5">
              <p className="kicker text-[#6a7771]">Follow the leads</p>
              <h2 className="display-font max-w-xl text-4xl font-bold leading-[1.02] tracking-[-0.05em] text-[#113b38] sm:text-5xl">
                Ilk ekranda sicak firsatlari goster, gerisi akisin icinde acilsin.
              </h2>
              <p className="max-w-xl text-base leading-7 text-[#5e6f69]">
                Zendesk tarzı bir landing, ilk saniyede güven verir. Bu sayfa da aynı mantıkla once aksiyon
                degerini, sonra urunun calisma sekillerini anlatir.
              </p>

              <div className="space-y-4 pt-2">
                {leadItems.map((item, index) => (
                  <div
                    key={item.title}
                    className={`flex items-start justify-between gap-4 rounded-[24px] border px-4 py-4 ${
                      index === 0
                        ? 'border-[#cdb89c] bg-white'
                        : 'border-transparent bg-[rgba(17,59,56,0.04)]'
                    }`}
                  >
                    <div className="space-y-2">
                      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#6a7771]">{index + 1}</p>
                      <h3 className="text-lg font-extrabold tracking-tight text-[#113b38]">{item.title}</h3>
                      <p className="max-w-lg text-sm leading-6 text-[#5f706a]">{item.body}</p>
                    </div>
                    <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-[#88a39a]" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[34px] border border-[#d8c8ae] bg-white p-4 shadow-[0_24px_60px_rgba(28,49,45,0.08)]">
              <div className="relative overflow-hidden rounded-[28px] bg-[#123f3c]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(167,223,208,0.24),transparent_28%),radial-gradient(circle_at_80%_24%,rgba(244,231,212,0.18),transparent_24%),linear-gradient(180deg,rgba(18,63,60,0.4),rgba(11,43,41,0.9))]" />
                <div className="relative aspect-[16/10] p-5 sm:p-6">
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                      <span className="meta-pill border-white/15 bg-white/10 text-white">Demo</span>
                      <button
                        type="button"
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/12 text-white backdrop-blur-sm"
                      >
                        <CirclePlay className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-[1.1fr_0.9fr]">
                      <div className="rounded-[24px] bg-white/10 p-4 text-white">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Feature story</p>
                        <h3 className="mt-2 text-2xl font-extrabold tracking-tight">
                          Basvuru akisi, reklam degil; veri destekli bir karar sistemi.
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-white/75">
                          Firsatlar, profil ve son tarih baglamina gore akarken kullanici tek bir panelde ne
                          yapmasi gerektigini gorur.
                        </p>
                      </div>

                      <div className="rounded-[24px] bg-[#f4e7d4] p-4 text-[#113b38]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6a7771]">Yol haritasi</p>
                        <div className="mt-4 space-y-3">
                          {['Kaydet', 'Hazirlan', 'Basvur'].map((step, index) => (
                            <div key={step} className="flex items-center gap-3 rounded-[18px] bg-white px-3 py-3">
                              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#113b38] text-xs font-bold text-[#f4e7d4]">
                                {index + 1}
                              </span>
                              <p className="text-sm font-bold">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs font-semibold text-white/70">
                      <span>1:08 demo flow</span>
                      <span>Preview / queue / action</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="section-shell py-12 lg:py-16">
          <motion.div {...reveal} className="grid gap-5 lg:grid-cols-3">
            {valueCards.map((card) => (
              <article key={card.title} className="rounded-[30px] border border-[#d6c5ad] bg-[#fff8ee] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[#113b38] text-[#f4e7d4]">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-[#113b38]">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#5f706a]">{card.body}</p>

                <div className="mt-5 rounded-[22px] border border-[#d6c5ad] bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6a7771]">Mini preview</p>
                  <div className="mt-3 space-y-2">
                    <div className="h-2 rounded-full bg-[#d8e8e0]" />
                    <div className="h-2 w-5/6 rounded-full bg-[#c7d7cf]" />
                    <div className="h-2 w-2/3 rounded-full bg-[#b7ccc2]" />
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        </section>

        <section className="section-shell py-8">
          <div className="rounded-[34px] bg-[#e8d4b8] px-6 py-7 text-[#113b38] md:flex md:items-center md:justify-between md:gap-6 md:px-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6a7771]">Try it now</p>
              <h2 className="display-font mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Radar akisini senin kampusun icin acik hale getirelim.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#576963]">
                Profil, firsat ve sync katmanlari tek yerde bulussun. Landing sayfasi sadece gorsel degil, urunun
                kullanim mantigini da anlatsin.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0">
              <button
                type="button"
                onClick={hasProfile ? onGoToDashboard : onStartOnboarding}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] bg-[#113b38] px-5 py-3 text-sm font-semibold text-[#f4e7d4] transition hover:bg-[#0b2d2b]"
              >
                {primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onViewAdmin}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] border border-[#113b38]/20 bg-white px-5 py-3 text-sm font-semibold text-[#113b38] transition hover:bg-[#fff8ef]"
              >
                Kurucu paneli
              </button>
            </div>
          </div>
        </section>

        <section className="border-y border-[#dccaaf] bg-[#f8f4ec] py-12 lg:py-16">
          <motion.div {...reveal} className="section-shell grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[32px] border border-[#d8c8ae] bg-white p-6">
              <p className="kicker text-[#6a7771]">What sets Radar apart</p>
              <h2 className="display-font mt-2 text-4xl font-bold tracking-[-0.05em] text-[#113b38] sm:text-5xl">
                Fark, estetikten once karar mantiginda.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#5f706a]">
                Zendesk benzeri bir landing, urunun iyi tasarlandigini bir bakista hissettirir. Biz de bu duyguyu
                kampus odakli veri akisi ve net sinyallerle kuruyoruz.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {[
                  { label: 'Fit dagilimi', value: '25/20/15', body: 'Bolum, GNO, sinif ve dil agirligi tek modelde.' },
                  { label: 'Risk okuma', value: 'Live', body: 'Deadline ve belge eksigi aninda gorunur.' },
                  { label: 'Odak', value: 'Action', body: 'Kullaniciya sonuclar degil, bir sonraki hamle verilir.' },
                ].map((item) => (
                  <div key={item.label} className="rounded-[24px] bg-[#f8f3ea] p-4">
                    <p className="display-font text-3xl font-bold tracking-tight text-[#113b38]">{item.value}</p>
                    <p className="mt-2 text-sm font-bold text-[#113b38]">{item.label}</p>
                    <p className="mt-1 text-sm leading-6 text-[#61706a]">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              <article className="rounded-[32px] border border-[#d8c8ae] bg-[#113b38] p-6 text-[#f4e7d4]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Agent watchtower</p>
                    <h3 className="mt-2 text-2xl font-extrabold tracking-tight">Arka plan sagligi görünür kalsin.</h3>
                  </div>
                  <Users className="h-6 w-6 text-[#a2d9c7]" />
                </div>

                <div className="mt-5 space-y-3">
                  {AGENT_SNAPSHOTS.slice(0, 3).map((agent) => (
                    <div key={agent.id} className="rounded-[22px] bg-white/10 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-white">{agent.name}</p>
                        <span className="status-pill status-safe">{agent.status}</span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-white/72">{agent.purpose}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-[32px] border border-[#d8c8ae] bg-white p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="kicker text-[#6a7771]">Source health</p>
                    <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-[#113b38]">Registry tek yerden okunur.</h3>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-[#0f4743]" />
                </div>

                <div className="mt-4 space-y-3">
                  {PLATFORM_SOURCES.slice(0, 4).map((source) => (
                    <div key={source.id} className="flex items-center justify-between rounded-[22px] bg-[#f7f2e8] px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-[#113b38]">{source.name}</p>
                        <p className="mt-1 text-xs text-[#63726d]">{source.cadence}</p>
                      </div>
                      <span
                        className={`status-pill ${
                          source.status === 'healthy'
                            ? 'status-safe'
                            : source.status === 'degraded'
                              ? 'status-warning'
                              : 'status-critical'
                        }`}
                      >
                        {source.status}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </motion.div>
        </section>

        <section className="section-shell py-12 lg:py-16">
          <motion.div {...reveal} className="grid gap-6">
            <div className="text-center">
              <p className="kicker text-[#6a7771]">Zendesk-style trust ladder</p>
              <h2 className="display-font mt-2 text-4xl font-bold tracking-[-0.05em] text-[#113b38] sm:text-5xl">
                Kampus ekipleri bu akisa neden guveniyor?
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {plans.map((plan, index) => (
                <article
                  key={plan.name}
                  className={`rounded-[30px] border p-5 ${
                    index === 1
                      ? 'border-[#113b38] bg-[#113b38] text-[#f4e7d4]'
                      : 'border-[#d8c8ae] bg-white text-[#113b38]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-extrabold">{plan.name}</p>
                    <span className={`meta-pill ${index === 1 ? 'border-white/15 bg-white/10 text-white' : 'border-[#d6c5ad] bg-[#f7f2e8] text-[#113b38]'}`}>
                      {plan.price}
                    </span>
                  </div>
                  <p className={`mt-3 text-sm leading-6 ${index === 1 ? 'text-white/72' : 'text-[#61706a]'}`}>{plan.details}</p>
                  <div className="mt-5 space-y-2">
                    {plan.features.map((feature) => (
                      <div key={feature} className={`flex items-center gap-2 text-sm ${index === 1 ? 'text-white' : 'text-[#113b38]'}`}>
                        <span className={`h-2 w-2 rounded-full ${index === 1 ? 'bg-[#a2d9c7]' : 'bg-[#0f4743]'}`} />
                        {feature}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="section-shell py-8">
          <div className="rounded-[34px] bg-[#113b38] px-6 py-7 text-[#f4e7d4] md:flex md:items-center md:justify-between md:gap-6 md:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">Trust signals</p>
              <h2 className="display-font mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Firsatlari kacirmayan ekipler, tek bir karar duzenini paylasir.
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/70">
                Kampus kulüpleri, kariyer ofisleri ve kurucu ekipler ayni dilde konusunca sonuc daha az kacirilmis
                deadline ve daha fazla tamamlanmis basvuru olur.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0">
              <button
                type="button"
                onClick={hasProfile ? onGoToDashboard : onStartOnboarding}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] bg-[#f4e7d4] px-5 py-3 text-sm font-semibold text-[#113b38] transition hover:bg-white"
              >
                {primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onViewAdmin}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] border border-white/15 bg-transparent px-5 py-3 text-sm font-semibold text-[#f4e7d4] transition hover:bg-white/8"
              >
                Kurucu paneli
              </button>
            </div>
          </div>
        </section>

        <section className="section-shell py-12 lg:py-16">
          <motion.div {...reveal} className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[34px] border border-[#d8c8ae] bg-white p-6">
              <p className="kicker text-[#6a7771]">Frequently asked</p>
              <h2 className="display-font mt-2 text-4xl font-bold tracking-[-0.05em] text-[#113b38] sm:text-5xl">
                Sorulari cevaplayan, satisa hazir bir landing.
              </h2>
              <div className="mt-6 space-y-4">
                {faqItems.map((faq, index) => (
                  <div
                    key={faq.question}
                    className={`rounded-[24px] border px-4 py-4 ${
                      index === 0 ? 'border-[#cdb89c] bg-[#fffaf3]' : 'border-[#e4d6c4] bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-extrabold tracking-tight text-[#113b38]">{faq.question}</h3>
                      <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-[#8da39b]" />
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5f706a]">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            <article className="overflow-hidden rounded-[34px] border border-[#d8c8ae] bg-[#f8f1e4] p-6 shadow-[0_24px_60px_rgba(28,49,45,0.08)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6a7771]">Final screen</p>
                  <h3 className="display-font mt-2 text-3xl font-bold tracking-tight text-[#113b38]">
                    Sell smarter, not harder.
                  </h3>
                </div>
                <Radar className="h-6 w-6 text-[#0f4743]" />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-[0.95fr_1.05fr]">
                <div className="rounded-[30px] bg-[#113b38] p-5 text-[#f4e7d4]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/58">Next action</p>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight">
                    {hasProfile ? 'Dashboardu ac ve en iyi firsatlari gor.' : 'Profilini olustur ve ilk firsati sec.'}
                  </p>
                  <div className="mt-5 space-y-3">
                    {[
                      'GNO ve bolum gir',
                      'Belge eksiklerini kontrol et',
                      'Gunluk aksiyon sirasi olustur',
                    ].map((item, index) => (
                      <div key={item} className="flex items-center gap-3 rounded-[20px] bg-white/10 px-3 py-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4e7d4] text-xs font-bold text-[#113b38]">
                          {index + 1}
                        </span>
                        <p className="text-sm font-semibold text-white">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[30px] border border-[#d6c5ad] bg-white p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6a7771]">Featured preview</p>
                  <div className="mt-4 space-y-3">
                    {featuredOpps.slice(0, 3).map((opportunity) => {
                      const risk = calculateRisk(opportunity.deadline);
                      return (
                        <button
                          key={opportunity.id}
                          type="button"
                          onClick={() => onViewOpportunity(opportunity)}
                          className="w-full rounded-[24px] border border-[#dfd1bd] bg-[#f8f4ec] p-4 text-left transition hover:-translate-y-0.5 hover:bg-white"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className={`status-pill ${getCategoryTone(opportunity.category)}`}>{opportunity.category}</span>
                            <span className={`status-pill ${getRiskTone(risk.level)}`}>{risk.level}</span>
                          </div>
                          <h4 className="mt-3 text-lg font-extrabold tracking-tight text-[#113b38]">{opportunity.title}</h4>
                          <div className="mt-3 flex items-center justify-between gap-3 text-xs font-semibold text-[#64726d]">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock3 className="h-3.5 w-3.5" />
                              {getDaysRemaining(opportunity.deadline)} gun
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <BriefcaseBusiness className="h-3.5 w-3.5" />
                              {opportunity.careerImpact}/10 etki
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-[#d8c8ae] bg-[#f4e7d4] py-12">
        <div className="section-shell flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="display-font text-xl font-bold text-[#113b38]">Firsat Kacirma Radari</p>
            <p className="mt-2 max-w-lg text-sm leading-6 text-[#5f706a]">
              Ogrenci tarafinda aksiyon kuyrugu, kurucu tarafinda registry ve watchtower, ayni urun mantiginda
              bulusur.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onViewAdmin}
              className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] border border-[#113b38]/20 bg-white px-5 py-3 text-sm font-semibold text-[#113b38] transition hover:bg-[#fff8ef]"
            >
              Kurucu paneli
            </button>
            <button
              type="button"
              onClick={hasProfile ? onGoToDashboard : onStartOnboarding}
              className="inline-flex items-center justify-center gap-2 rounded-[var(--radar-radius-btn)] bg-[#113b38] px-5 py-3 text-sm font-semibold text-[#f4e7d4] transition hover:bg-[#0b2d2b]"
            >
              {primaryCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
