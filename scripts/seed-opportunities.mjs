import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local', override: true });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ HATA: .env.local içinde VITE_SUPABASE_URL veya SUPABASE_SERVICE_ROLE_KEY bulunamadı.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const SEED_OPPORTUNITIES = [
  {
    id: 'opp-tav-hackathon-2026',
    title: 'TAV Havalimanları Akıllı Havacılık Hackathonu',
    organization: 'TAV Teknoloji & Havalimanları',
    company: 'TAV Technologies',
    category: 'hackathon',
    source: 'TAV Havalimanları Karari',
    deadline: '2026-08-15',
    is_online: true,
    location: 'Online / İstanbul',
    description: 'Havalimanı operasyonları, yolcu deneyimi ve sürdürülebilirlik konularında yapay zeka ve IoT tabanlı prototipler geliştirin. Birinci ekibe 100.000 TL ödül ve TAV Teknoloji Kuluçka Merkezinde staj/iş imkanı.',
    summary: 'Yapay zeka ve IoT ile akıllı havalimanı çözümleri geliştir, 100K₺ ödül kazan.',
    source_url: 'https://tavtechnologies.aero',
    original_url: 'https://tavtechnologies.aero/hackathon',
    target_departments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Endüstri Mühendisliği'],
    required_departments: ['Bilgisayar Mühendisliği', 'Yönetim Bilişim Sistemleri', 'Yazılım Mühendisliği'],
    required_years: [2, 3, 4],
    min_gpa: 2.50,
    required_skills: ['python', 'react', 'git_github', 'node_js'],
    required_documents: ['cv', 'github', 'linkedin'],
    language_requirement: 'İngilizce (Orta)',
    career_impact_score: 9,
    is_active: true,
    difficulty: 'Zor',
    ai_brief: '• Yapay zeka ve akıllı ulaşım odaklı 48 saatlik hackathon.\n• Toplam 150.000 TL ödül havuzu ve TAV kuluçka teklifi.\n• Takım boyutu 2-4 kişi, sunumlar jüri önünde yapılacaktır.'
  },
  {
    id: 'opp-tubitak-2247c-2026',
    title: 'TÜBİTAK 2247-C Stajyer Araştırmacı Burs Programı (STAR)',
    organization: 'TÜBİTAK BİDEB',
    company: 'TÜBİTAK',
    category: 'burs',
    source: 'TÜBİTAK BİDEB Resmi Duyurusu',
    deadline: '2026-09-01',
    is_online: true,
    location: 'Ankara / Türkiye Geneli',
    description: 'Lisans öğrencilerinin TÜBİTAK tarafından desteklenen araştırma projelerinde görev alarak AR-GE deneyimi kazanmasını amaçlayan burs programıdır. Aylık 4.000 TL burs ödemesi sağlanır.',
    summary: 'TÜBİTAK projelerinde yer al, aylık 4.000₺ burs kazan.',
    source_url: 'https://tubitak.gov.tr',
    original_url: 'https://star.tubitak.gov.tr',
    target_departments: ['Tüm Mühendislikler', 'Yönetim Bilişim Sistemleri', 'Temel Bilimler'],
    required_departments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Yazılım Mühendisliği'],
    required_years: [2, 3, 4],
    min_gpa: 3.00,
    required_skills: ['python', 'sql', 'excel'],
    required_documents: ['cv', 'transcript'],
    language_requirement: 'Türkçe',
    career_impact_score: 9,
    is_active: true,
    difficulty: 'Orta',
    ai_brief: '• Lisans öğrencileri için TÜBİTAK AR-GE proje bursu.\n• Asgari 3.00 GNO ve onaylı transkript şartı.\n• Araştırma raporu ve akademik mentorluk dahil.'
  },
  {
    id: 'opp-trendyol-tech-intern-2026',
    title: 'Trendyol Tech Talent Summer Internship 2026',
    organization: 'Trendyol Group',
    company: 'Trendyol',
    category: 'staj',
    source: 'Trendyol Careers',
    deadline: '2026-07-30',
    is_online: true,
    location: 'İstanbul (Hibrit) / Online',
    description: 'Türkiye\'nin önde gelen e-ticaret platformunda Data, Software ve Product ekipleriyle birlikte gerçek ölçekli sistemlerde çalışma fırsatı. Başarılı stajyerlere dönem içi part-time veya mezuniyet sonrası teklif.',
    summary: 'Trendyol Tech ekibinde yaz stajı ile yüksek ölçekli e-ticaret sistemlerini deneyimle.',
    source_url: 'https://trendyol.com',
    original_url: 'https://careers.trendyol.com/tech-internship',
    target_departments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Endüstri Mühendisliği'],
    required_departments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
    required_years: [3, 4],
    min_gpa: 2.80,
    required_skills: ['sql', 'python', 'java', 'git_github'],
    required_documents: ['cv', 'transcript', 'github', 'linkedin'],
    language_requirement: 'İngilizce (İyi)',
    career_impact_score: 10,
    is_active: true,
    difficulty: 'Zor',
    ai_brief: '• Trendyol mühendisleriyle birebir çalışma imkanı.\n• Algoritma ve SQL değerlendirme testi uygulanacaktır.\n• Staj sonrası MT ve Return Offer şansı.'
  },
  {
    id: 'opp-global-ai-bootcamp-2026',
    title: 'Global AI Hub: Python & Machine Learning Bootcamp',
    organization: 'Global AI Hub & Swiss AI Association',
    company: 'Global AI Hub',
    category: 'sertifika',
    source: 'Global AI Hub Platformu',
    deadline: '2026-08-10',
    is_online: true,
    location: 'Online',
    description: '6 haftalık canlı kodlama oturumları, mentor desteği ve bitirme projesi içeren ücretsiz yapay zeka eğitimi. Tamamlayanlara uluslararası geçerli Swiss AI Association onaylı sertifika verilmektedir.',
    summary: '6 haftalık canlı ML bootcamp\'ine katıl, uluslararası sertifikanı al.',
    source_url: 'https://globalaihub.com',
    original_url: 'https://globalaihub.com/courses/ml-bootcamp',
    target_departments: ['Tüm Bölümler'],
    required_departments: [],
    required_years: [1, 2, 3, 4],
    min_gpa: 0,
    required_skills: ['python'],
    required_documents: ['cv'],
    language_requirement: 'Türkçe / İngilizce',
    career_impact_score: 8,
    is_active: true,
    difficulty: 'Kolay',
    ai_brief: '• Tamamen ücretsiz ve online 6 haftalık bootcamp.\n• Bitirme projesi portföy garantili.\n• Sertifika LinkedIn uyumludur.'
  },
  {
    id: 'opp-tezv-burs-2026',
    title: 'Türk Eğitim Vakfı (TEV) Üstün Başarı Lisans Bursu',
    organization: 'Türk Eğitim Vakfı',
    company: 'TEV',
    category: 'burs',
    source: 'TEV Başvuru Portalı',
    deadline: '2026-09-15',
    is_online: true,
    location: 'Türkiye Geneli',
    description: 'YKS\'de ilk 5.000\'e giren veya ara sınıflarda GNO\'su 3.50 ve üzeri olan lisans öğrencilerine verilen prestijli başarı bursudur. Aylık burs desteğinin yanı sıra liderlik akademi eğitimleri sunulur.',
    summary: 'TEV Üstün Başarı Bursu ile eğitim desteği ve liderlik akademisine katıl.',
    source_url: 'https://tev.org.tr',
    original_url: 'https://tev.org.tr/burslarimiz',
    target_departments: ['Tüm Lisans Bölümleri'],
    required_departments: [],
    required_years: [1, 2, 3, 4],
    min_gpa: 3.50,
    required_skills: [],
    required_documents: ['cv', 'transcript', 'motivasyon_mektubu'],
    language_requirement: 'Türkçe',
    career_impact_score: 9,
    is_active: true,
    difficulty: 'Zor',
    ai_brief: '• Yüksek burs tutarı ve mülakatlı seçim süreci.\n• 3.50 GNO barajı kesindir.\n• Mülakat komisyon değerlendirmesi mevcuttur.'
  },
  {
    id: 'opp-garanti-datathon-2026',
    title: 'Garanti BBVA Veri Analitiği & Datathon 2026',
    organization: 'Garanti BBVA & Veri Bilimi Grubu',
    company: 'Garanti BBVA',
    category: 'yarışma',
    source: 'Garanti BBVA Kariyer',
    deadline: '2026-08-25',
    is_online: true,
    location: 'Online / İstanbul',
    description: 'Gerçek bankacılık verileri üzerinden dolandırıcılık tespiti ve müşteri churn tahmini modelleri geliştirin. Dereceye giren ilk 3 takıma teknoloji çekleri ve veri analisti mülakat önceliği.',
    summary: 'Gerçek bankacılık verisiyle ML modeli geliştir, para ödülü ve iş imkanı kazan.',
    source_url: 'https://garantibbva.com.tr',
    original_url: 'https://garantibbva.com.tr/datathon',
    target_departments: ['Yönetim Bilişim Sistemleri', 'Veri Bilimi', 'Bilgisayar Mühendisliği', 'İstatistik'],
    required_departments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
    required_years: [2, 3, 4],
    min_gpa: 2.50,
    required_skills: ['python', 'sql', 'power_bi', 'excel'],
    required_documents: ['cv', 'github', 'linkedin'],
    language_requirement: 'Türkçe',
    career_impact_score: 9,
    is_active: true,
    difficulty: 'Orta',
    ai_brief: '• Finansal teknoloji ve veri madenciliği odaklı yarışma.\n• Kaggle benzeri skor tablosu ve canlı değerlendirme.\n• Garanti BBVA Veri ekibinden mentorluk.'
  }
];

async function seed() {
  console.log('🚀 Supabase "opportunities" veritabanı tohumlama başlatılıyor...');
  
  for (const opp of SEED_OPPORTUNITIES) {
    const { error } = await supabase
      .from('opportunities')
      .upsert(opp, { onConflict: 'id' });

    if (error) {
      console.error(`❌ Fırsat eklenirken hata (${opp.id}):`, error.message);
    } else {
      console.log(`✅ Fırsat senkronize edildi: ${opp.title}`);
    }
  }

  console.log('🎉 Tohumlama tamamlandı!');
}

seed().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
