import { Award, Briefcase, CalendarDays, Flame, Rocket, type LucideIcon } from 'lucide-react';
import type { CategoryKey, Opportunity } from '../types';

export interface CategoryGuide {
  title: string;
  body: string;
}

export interface CategoryHighlight {
  label: string;
  value: string;
}

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  tagline: string;
  description: string;
  pillClass: string;
  oppFilter: (o: Opportunity) => boolean;
  guides: CategoryGuide[];
  highlights: CategoryHighlight[];
}

export const CATEGORY_META: Record<CategoryKey, CategoryMeta> = {
  hackathon: {
    key: 'hackathon',
    label: 'Hackathonlar',
    shortLabel: 'Hackathon',
    icon: Rocket,
    tagline: '48 saatte fikri ürüne dönüştür',
    description:
      'Türkiye ve global ölçekteki hackathonları tek yerde topla. Takım arkadaşlarınla kayıt ol, ödül havuzunu gör, son başvuru tarihini kaçırma. Hackathonlar kariyerine en hızlı ivmeyi kazandırır.',
    pillClass: 'lb-pill-emerald',
    oppFilter: (o) => o.category === 'hackathon',
    highlights: [
      { label: 'Ortalama süre', value: '24–48 saat' },
      { label: 'Ödül havuzu', value: '50K₺+' },
      { label: 'Takım boyutu', value: '2–5 kişi' },
    ],
    guides: [
      {
        title: 'Hackathon nedir, sana ne kazandırır?',
        body: 'Belirli bir tema üzerinde sınırlı sürede çalışan takımların prototip ürettiği yarışmalardır. Portföyüne gerçek bir proje katar, network\'ünü genişletir ve şirketlere doğrudan referans olur. Birçok ekip hackathon sonrası tam zamanlı iş teklifi alır.',
      },
      {
        title: 'Başvurmadan önce hazırlık',
        body: 'Takımını erken kur (en az 1 geliştirici + 1 tasarımcı + 1 iş/veri kişisi ideal). Git/GitHub akıcılığı, demo sunum becerisi ve fikir pitch\'i en kritik yeteneklerdir. Önceden bir fikir bankası ve hazır boilerplate (auth, DB, UI kit) işini hızlandırır.',
      },
      {
        title: 'Kazanma ipuçları',
        body: 'Jüriye teknik karmaşıklık değil "çözdüğün problem"i anlat. Demo 3 dakikayı geçmesin, çalışır özelliği göster. README ve 30 saniyelik pitch videosu hazırla. Son 4 saatte yeni özellik ekleme, mevcutını parlat.',
      },
    ],
  },
  burs: {
    key: 'burs',
    label: 'Burslar',
    shortLabel: 'Burs',
    icon: Award,
    tagline: 'Burs kaçmasın, GNO\'nun karşılığını al',
    description:
      'TÜBİTAK, TEV, Vakıf ve özel sektör burslarını GNO, sınıf ve bölümüne göre filtrele. Başvuru evraklarını erken tamamla, son tarih yaklaşan bursları öncelik sırasıyla gör.',
    pillClass: 'lb-pill-lime',
    oppFilter: (o) => o.category === 'burs',
    highlights: [
      { label: 'Ortalama destek', value: '1.500–5.000₺/ay' },
      { label: 'Min. GNO', value: '2.50–3.50' },
      { label: 'Evrak', value: 'CV + transkript' },
    ],
    guides: [
      {
        title: 'Burs türleri ve uygunluk',
        body: 'Başarı bursu (GNO barajlı), ihtiyaç bursu (gelir belgesi), araştırma bursu (TÜBİTAK 2247-C gibi proje tabanlı) ve vakıf bursları olarak ayrılır. Her türün farklı evrak ve kriter seti vardır; radarın profiline göre en yüksek fit skoru veren bursları öne çıkarır.',
      },
      {
        title: 'Başvuru evrakları',
        body: 'Güncel transkript (onaylı), CV, niyet/motivasyon mektubu ve başvuru formu en yaygın evraklar. İhtiyaç burslarında gelir belgesi, araştırma burslarında proje yürütücüsünden destek mektubu istenir. Evrakları tek bir klasörde güncel tut.',
      },
      {
        title: 'GNO barajını aşmak',
        body: 'Baraj altı aday sistemce otomatik reddedilir. Sınırda olanlar (3.00–3.10) ek puan için İngilizce sertifikası, gönüllülük ve liderlik aktivitelerini ekleyebilir. Son başvuru tarihinden en az 1 hafta önce evrak yüklemeyi alışkanlık edin.',
      },
    ],
  },
  staj: {
    key: 'staj',
    label: 'Stajlar',
    shortLabel: 'Staj',
    icon: Briefcase,
    tagline: 'İlk iş deneyimini planlı kazan',
    description:
      'Ulusal Staj Programı, özel sektör ve kamu stajlarını bölüm ve sınıfına göre eşleştir. Zorunlu stajını nerede yapacağına erken karar ver, başvuru penceresini kaçırma.',
    pillClass: 'lb-pill-amber',
    oppFilter: (o) => o.category === 'staj',
    highlights: [
      { label: 'Süre', value: '20–60 iş günü' },
      { label: 'Sınıf', value: '2–4. sınıf' },
      { label: 'Min. GNO', value: '2.00+' },
    ],
    guides: [
      {
        title: 'Staj türleri ve zorunluluk',
        body: 'Zorunlu staj (müfredat gereği), gönüllü staj (deneyim için) ve yaz stajı programları olarak ayrılır. Ulusal Staj Programı (Kariyer Kapısı) gibi platformlar liyakat puanı ile eşleştirme yapar; GNO, üniversite ve beceri katsayılarını birleştirir.',
      },
      {
        title: 'Doğru yeri seçmek',
        body: 'Kariyer hedefinle (veri, yazılım, ürün, danışmanlık) uyumlu bir alan seç. Staj sonrası tam zamanlı iş olasılığını araştır; holding ve büyük teknoloji şirketleri MT/return-offer programları sunar. Lokasyon ve uzaktan seçeneklerini evrak aşamasında netleştir.',
      },
      {
        title: 'Başvuru ve kabul süreci',
        body: 'Onaylı transkript, güncel CV ve başvuru formu temel evraklar. Bazı kurumlar İngilizce dil skoru veya online değerlendirme sınavı ister. Kabul sonrası staj defteri ve sigorta bildirimi için okul koordinatörlüğünle iletişimi erken kur.',
      },
    ],
  },
  bootcamp: {
    key: 'bootcamp',
    label: 'Bootcamp\'ler',
    shortLabel: 'Bootcamp',
    icon: Flame,
    tagline: 'Yoğun eğitim, sertifikalı çık',
    description:
      'Full-stack, veri, AI ve ürün bootcamp\'lerini tek yerde karşılaştır. Mentor eşliğinde proje üret, sertifika al, iş garantili programlarla kariyerini hızlandır.',
    pillClass: 'lb-pill-coral',
    oppFilter: (o) => o.category === 'sertifika' || /bootcamp/i.test(o.title),
    highlights: [
      { label: 'Süre', value: '4–16 hafta' },
      { label: 'Format', value: 'Online/hibrit' },
      { label: 'Çıktı', value: 'Sertifika + proje' },
    ],
    guides: [
      {
        title: 'Bootcamp mi, kendi kendine mi?',
        body: 'Bootcamp; yapı, mentor, akran grubu ve disiplin isteyenler için ideal. Ücretsiz kaynaklarla ilerleyebilen ve motive olan biri için pahalı bir bootcamp gereksiz olabilir. İş garantili programlarda "ücret yalnızca işe girince" modeli (ISA) riski düşürür.',
      },
      {
        title: 'Doğru programı seçmek',
        body: 'Müfredatı (güncel teknolojiler), mentor profilini, mezun istihdam oranını ve projeyi kontrol et. "İş garantisi" vaadinin koşullarını küçük puntolarla oku. Deneme haftası veya ücretsiz tanıtım oturumuna katılarak tarzını test et.',
      },
      {
        title: 'Mezuniyet sonrası',
        body: 'Bootcamp projesini portföyüne koy, GitHub\'ını güncelle ve LinkedIn\'de sertifikayı ekle. Mezun network\'ünden referans iste. Bootcamp sonrası ilk 3 ay aktif iş arama penceresini kaçırma; ekibiyle hackathon\'a katılarak görünürlüğü artır.',
      },
    ],
  },
  etkinlik: {
    key: 'etkinlik',
    label: 'Etkinlikler',
    shortLabel: 'Etkinlik',
    icon: CalendarDays,
    tagline: 'Toplulukla büyü, network\'ü genişlet',
    description:
      'DevFest, teknoloji talk\'ları, kariyer fuarları ve akademik etkinlikleri tek takvimde gör. Konuşmacılarla tanış, son kayıt tarihlerini kaçırma.',
    pillClass: 'lb-pill-neutral',
    oppFilter: (o) => o.category === 'yarışma' || o.category === 'akademik',
    highlights: [
      { label: 'Format', value: 'Online/yüz yüze' },
      { label: 'Süre', value: '1–3 gün' },
      { label: 'Kazanç', value: 'Network + sertifika' },
    ],
    guides: [
      {
        title: 'Etkinlikler sana ne kazandırır?',
        body: 'Sektör profesyonelleriyle tanışma, güncel trendleri ilk elden öğrenme ve iş referansları edinme fırsatı. Konuşmacılara kaliteli soru soran biri hatırlanır; etkinlik sonrası LinkedIn bağlantısı kariyer kapısı açabilir.',
      },
      {
        title: 'Hangi etkinliğe gitmeli?',
        body: 'Kariyer hedefinle ilgili toplulukları takip et (GDG, Women in Tech, üniversite kulüpleri). Yüz yüze etkinlikler network için, online etkinlikler içerik için daha verimli. Konuşmacı listesi ve workshop içeriğini önceden incele.',
      },
      {
        title: 'Etkinlikte ve sonrasında',
        body: 'İş kartı/LinkedIn QR hazır tut. Konuşmacılara spesifik, hazırlıklı soru sor. Etkinlik hashtag\'ini kullan, notlarını 24 saat içinde özetle. Tanıştığın kişilerle 48 saat içinde kısa bir takip mesajı gönder.',
      },
    ],
  },
};

/** Navbar sırası. */
export const CATEGORY_NAV_ORDER: CategoryKey[] = ['hackathon', 'burs', 'staj', 'bootcamp', 'etkinlik'];

/**
 * Bir fırsatın hangi portal vokabülerine düştüğünü döndürür.
 * Eşleme oppFilter üzerinden yapılır; portal tanımı değişirse etiket kendiliğinden takip eder.
 */
export function portalMetaOf(o: Opportunity): CategoryMeta | null {
  const key = CATEGORY_NAV_ORDER.find((k) => CATEGORY_META[k].oppFilter(o));
  return key ? CATEGORY_META[key] : null;
}

/** İlgi alanları için tanıtıcı metin (profil bölümü + agent bağlamı). */
export const INTEREST_BLURBS: Record<string, string> = {
  burs: 'GNO ve gelir kriterlerine göre bursları takip eder; erken evrak tamamlamak seni öne çıkarır.',
  staj: 'Kurumsal staj ve MT akışlarını kariyer hedefinle eşleştirir; 3-4. sınıf en verimli pencere.',
  hackathon: 'Kısa süreli teknik yarışmalarla portföyüne gerçek proje katar; network ve iş teklifi kapısı.',
  yarışma: 'Case/proje tabanlı yarışmalarla problem çözme ve sunum becerini geliştirir.',
  sertifika: 'Bootcamp ve sertifikalarla hızlı yetkinlik kazanırsın; iş garantili programlar riski düşürür.',
  akademik: 'Laboratuvar, araştırma ve akademik burslarla bilimsel kariyerine temel atarsın.',
};
