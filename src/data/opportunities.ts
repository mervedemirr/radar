import { Opportunity, SkillCategory, CareerPreset } from '../types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'technical',
    name: 'Teknik Beceriler',
    skills: [
      { id: 'python', name: 'Python' },
      { id: 'sql', name: 'SQL' },
      { id: 'c_sharp', name: 'C#' },
      { id: 'javascript', name: 'JavaScript' },
      { id: 'react', name: 'React' },
      { id: 'nextjs', name: 'Next.js' },
      { id: 'power_bi', name: 'Power BI' },
      { id: 'excel', name: 'Excel' },
      { id: 'machine_learning', name: 'Machine Learning' },
      { id: 'data_analysis', name: 'Data Analysis' },
      { id: 'nlp', name: 'NLP (Doğal Dil İşleme)' },
      { id: 'computer_vision', name: 'Computer Vision' },
      { id: 'git_github', name: 'Git & GitHub' },
      { id: 'html_css', name: 'HTML & CSS' }
    ]
  },
  {
    id: 'datascience',
    name: 'Veri Bilimi Özel',
    skills: [
      { id: 'veri_temizleme', name: 'Veri Temizleme & Ön İşleme' },
      { id: 'veri_gorsellestirme', name: 'Veri Görselleştirme' },
      { id: 'regresyon', name: 'Regresyon Analizleri' },
      { id: 'siniflandirma', name: 'Sınıflandırma Modelleri' },
      { id: 'clustering', name: 'Kümeleme (Clustering)' },
      { id: 'model_degerlendirme', name: 'Model Değerlendirme & Metrikler' },
      { id: 'feature_engineering', name: 'Feature Engineering' }
    ]
  },
  {
    id: 'ai',
    name: 'Yapay Zekâ ve Üretken AI',
    skills: [
      { id: 'prompt_engineering', name: 'Prompt Engineering' },
      { id: 'llm_kullanimi', name: 'LLM Kullanımı & Fine-Tuning' },
      { id: 'api_entegrasyonu', name: 'API Entegrasyonu (OpenAI/Gemini)' },
      { id: 'chatbot_gelistirme', name: 'Sohbet Robotu (Chatbot) Mimarisi' },
      { id: 'recommendation_system', name: 'Öneri Sistemleri (Recommendation)' },
      { id: 'nlp_modelleme', name: 'Doğal Dil İşleme Modelleme' }
    ]
  },
  {
    id: 'softskills',
    name: 'Sosyal Beceriler (Soft Skills)',
    skills: [
      { id: 'takim_calismasi', name: 'Takım Çalışması & Uyum' },
      { id: 'presentation', name: 'Sunum & Hitabet Becerisi' },
      { id: 'problem_cozme', name: 'Analitik Problem Çözme' },
      { id: 'time_management', name: 'Zaman Yönetimi & Planlama' },
      { id: 'liderlik', name: 'Liderlik ve İnisiyatif' },
      { id: 'communication', name: 'Sözlü & Yazılı İletişim' }
    ]
  },
  {
    id: 'career',
    name: 'Kariyer Hazırlık',
    skills: [
      { id: 'cv_hazirlama', name: 'Profesyonel CV Hazırlama' },
      { id: 'portfolio_olusturma', name: 'GitHub/Web Portfolyosu' },
      { id: 'linkedin_opt', name: 'LinkedIn Profil Optimizasyonu' },
      { id: 'motivasyon_mektubu', name: 'Niyet/Motivasyon Mektubu Yazımı' },
      { id: 'mulakat_prep', name: 'Teknik & İK Mülakat Hazırlığı' }
    ]
  }
];

export const CAREER_PRESETS: CareerPreset[] = [
  {
    id: 'Data Scientist',
    name: 'Veri Bilimci (Data Scientist)',
    coreSkills: ['python', 'sql', 'machine_learning', 'data_analysis', 'veri_temizleme', 'siniflandirma', 'model_degerlendirme'],
    description: 'Büyük veri kümelerini analiz ederek anlamlı içgörüler elde eden, tahminsel modeller oluşturan ve iş problemlerine matematiksel çözümler sunan uzman.'
  },
  {
    id: 'AI Engineer',
    name: 'Yapay Zekâ Mühendisi (AI Engineer)',
    coreSkills: ['python', 'machine_learning', 'nlp', 'prompt_engineering', 'llm_kullanimi', 'api_entegrasyonu', 'git_github'],
    description: 'Modern Transformer modelleri, bilgisayarlı görü sistemleri ve üretken yapay zekâ entegrasyonları geliştirerek akıllı yazılımlar üreten uzman.'
  },
  {
    id: 'Data Analyst',
    name: 'Veri Analisti (Data Analyst)',
    coreSkills: ['excel', 'sql', 'power_bi', 'data_analysis', 'veri_gorsellestirme', 'veri_temizleme', 'communication'],
    description: 'Verileri temizleyip özetleyerek, iş departmanları için performans izleme panelleri (dashboard) oluşturan ve stratejik kararlara veriyle yön veren uzman.'
  },
  {
    id: 'Business Analyst',
    name: 'İş Analisti (Business Analyst)',
    coreSkills: ['excel', 'power_bi', 'communication', 'problem_cozme', 'time_management', 'presentation', 'liderlik'],
    description: 'Yazılım ekipleri ile iş birimleri arasında köprü kurarak, iş gereksinimlerini teknik süreçlere dönüştüren ve operasyonel verimliliği artıran uzman.'
  },
  {
    id: 'Software Developer',
    name: 'Yazılım Geliştirici (Software Developer)',
    coreSkills: ['javascript', 'react', 'nextjs', 'c_sharp', 'git_github', 'html_css', 'takim_calismasi'],
    description: 'Masaüstü, web veya mobil platformlarda kararlı çalışan, performansı yüksek ve modern standartlara uygun kod mimarileri tasarlayan mühendis.'
  },
  {
    id: 'Product Manager',
    name: 'Ürün Yöneticisi (Product Manager)',
    coreSkills: ['communication', 'liderlik', 'time_management', 'presentation', 'problem_cozme', 'cv_hazirlama'],
    description: 'Bir dijital ürünün fikirden lansmana kadar uzanan yaşam döngüsünü yöneten, ekipleri koordine ederek kullanıcı ihtiyaçlarına göre yol haritası belirleyen lider.'
  }
];

export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'opp-1',
    title: 'Ulusal Staj Programı 2026',
    company: 'T.C. Cumhurbaşkanlığı İnsan Kaynakları Ofisi',
    category: 'staj',
    source: 'Kariyer Kapısı',
    deadline: '2026-06-15', // 4 days remaining (Kritik/Yüksek Risk!)
    isOnline: false,
    location: 'Ankara / İstanbul / İzmir (Tüm İl Müdürlükleri)',
    description: 'Cumhurbaşkanlığı himayesinde yürütülen, tüm kamu kurumlarında ve seçkin özel sektör kuruluşlarında liyakat esaslı, staj eşleşmeleri sağlayan ulusal ölçekli staj seferberliği programıdır. Başvuru aşamasından sonra adaylara GNO, üniversite ve beceri katsayılarına göre puan üretilir.',
    originalUrl: 'https://kariyerkapisi.cbiko.gov.tr/',
    requiredDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'İşletme', 'İktisat', 'Endüstri Mühendisliği'],
    requiredYears: [2, 3, 4],
    minGPA: 2.0,
    requiredSkills: ['excel', 'git_github', 'cv_hazirlama', 'linkedin_opt'],
    requiredDocuments: ['cv', 'transcript'],
    difficulty: 'Orta',
    careerImpact: 8,
    aiBrief: '• Kamu ve özel sektör staj eşleşmesi sağlar.\n• Aday havuzunda liyakat puanı hesaplanır.\n• Başvuru için güncel öğrenci transkripti ve onaylı CV yüklenmesi zorunludur.\n• Geciken başvurularda yedek listeye dahi girilemez.'
  },
  {
    id: 'opp-2',
    title: '2247-C Stajyer Araştırmacı Burs Programı (STAR)',
    company: 'TÜBİTAK',
    category: 'burs',
    source: 'TÜBİTAK BİDEB Duyuruları',
    deadline: '2026-06-13', // 2 days remaining (Kritik Kaçırma Riski!)
    isOnline: true,
    location: 'Uzaktan / Üniversite Araştırma Laboratuvarı',
    description: 'Üniversitelerde yürütülen TÜBİTAK destekli araştırma projelerinde lisans öğrencilerinin stajyer araştırmacı olarak yer almasını teşvik eden prestijli burs programıdır. Aylık ödeme planına sahip olup, akademik kariyer düşünen öğrenciler için eşsiz bir referanstır.',
    originalUrl: 'https://www.tubitak.gov.tr/',
    requiredDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Veri Bilimi', 'Endüstri Mühendisliği'],
    requiredYears: [3, 4],
    minGPA: 3.0,
    requiredSkills: ['python', 'machine_learning', 'data_analysis', 'veri_temizleme'],
    requiredDocuments: ['cv', 'transcript'],
    difficulty: 'Zor',
    careerImpact: 9,
    aiBrief: '• TÜBİTAK onaylı projelerde burslu staj imkanı.\n• Aylık sabit burs ödemesi sağlanır.\n• Öğrencinin asgari GNO barajı 3.00’tür ve altı sistemce doğrudan reddedilir.\n• Proje yürütücüsünden niyet mektubu talep edilebilir.'
  },
  {
    id: 'opp-3',
    title: 'Trendyol Tech Summer Hackathon & Bootcamp 2026',
    company: 'Trendyol Group',
    category: 'hackathon',
    source: 'Techcareer.net',
    deadline: '2026-06-25', // 14 days remaining (Orta Risk)
    isOnline: true,
    location: 'İstanbul (Final Hibrit)',
    description: 'Büyük ölçekli web sistemleri, dağıtık mimariler ve e-ticaret lojistik optimizasyon algoritmaları üzerinde 48 saat kesintisiz kodlama maratonudur. Hackathon şampiyonlarına doğrudan Trendyol bünyesinde tam zamanlı iş veya staj imkanı tanınacaktır.',
    originalUrl: 'https://www.techcareer.net/',
    requiredDepartments: ['Bilgisayar Mühendisliği', 'Yönetim Bilişim Sistemleri', 'Yazılım Mühendisliği'],
    requiredYears: [3, 4],
    minGPA: 0.0, // GPA restriction is absent
    requiredSkills: ['javascript', 'react', 'nextjs', 'git_github', 'takim_calismasi', 'problem_cozme'],
    requiredDocuments: ['cv', 'portfolio'],
    difficulty: 'Zor',
    careerImpact: 10,
    aiBrief: '• 48 saatlik yoğun kodlama yarışması.\n• Sektörün lider mühendislerinden birebir mentorluk imkanı.\n• Kazanan ekiplere para ödülü ve direkt Trendyol staj/iş teklifi sunulur.\n• GitHub portfolyonuzun güncel olması değerlendirmede %50 etkilidir.'
  },
  {
    id: 'opp-4',
    title: 'Akbank Gençlik Akademisi Python Veri Bilimi Kampı',
    company: 'Akbank / Kodluyoruz',
    category: 'sertifika',
    source: 'Kodluyoruz Platformu',
    deadline: '2026-06-18', // 7 days remaining (Yüksek Risk)
    isOnline: true,
    location: 'Online',
    description: 'Katılımcılara Python temellerinden başlayarak veri görselleştirme, istatistiksel analiz, makine öğrenmesi algoritmaları ve veri temizleme süreçlerini öğreten 6 haftalık yoğun senkron eğitim programıdır. Tamamlayanlara Akbank onaylı sertifika verilir.',
    originalUrl: 'https://www.kodluyoruz.org/',
    requiredDepartments: [], // open to all
    requiredYears: [1, 2, 3, 4],
    minGPA: 0.0,
    requiredSkills: ['python', 'sql', 'data_analysis', 'veri_gorsellestirme', 'time_management'],
    requiredDocuments: ['cv', 'linkedin_opt'],
    difficulty: 'Orta',
    careerImpact: 7,
    aiBrief: '• 6 hafta boyunca her Cumartesi senkron canlı dersler.\n• Bitirme projesi tabanlı sertifikasyon.\n• LinkedIn pratik entegrasyonu ve CV hazırlama desteği.\n• Katılım tamamen ücretsizdir ancak mülakat aşaması bulunmaktadır.'
  },
  {
    id: 'opp-5',
    title: 'TEV Üstün Başarı Bursu Planı',
    company: 'Türk Eğitim Vakfı (TEV)',
    category: 'burs',
    source: 'TEV Resmi Web Sitesi',
    deadline: '2026-06-30', // 19 days remaining (Düşük Risk)
    isOnline: false,
    location: 'Tüm Türkiye',
    description: 'Geleceğin liderleri olarak görülen olağanüstü akademik başarıya sahip, ancak maddi desteğe ihtiyaç duyan başarılı lisans öğrencilerine tahsis edilen prestijli liderlik bursudur.',
    originalUrl: 'https://www.tev.org.tr/',
    requiredDepartments: [],
    requiredYears: [2, 3],
    minGPA: 3.5, // High GPA threshold!
    requiredSkills: ['liderlik', 'time_management', 'communication', 'presentation'],
    requiredDocuments: ['cv', 'transcript', 'motivasyon_mektubu'],
    difficulty: 'Zor',
    careerImpact: 7,
    aiBrief: '• Çok yüksek maddi burs desteği sağlar.\n• Üstün başarı kriteri olarak asgari GNO 3.50 şart koşturulur.\n• Yazılı mülakat ve niyet mektubu komisyon incelemesinden geçer.\n• İngilizce dil testi veya skoru sunulması ek puandır.'
  },
  {
    id: 'opp-6',
    title: 'Google Summer of Code (GSoC) 2026',
    company: 'Google Open Source',
    category: 'akademik',
    source: 'Google Developers Blog',
    deadline: '2026-07-15', // > 30 days remaining (Düşük Risk)
    isOnline: true,
    location: 'Uzaktan / Global',
    description: 'Dünya genelindeki öğrencileri açık kaynak projelerinde kod geliştirmek ve topluluğa kazandırmak üzere koordine eden, yüksek prestijli küresel bir programdır. Öğrenciler seçkin açık kaynak vakaları altında (Apache, Python, Linux, vb.) mentor eşliğiyle kod üretir.',
    originalUrl: 'https://summerofcode.withgoogle.com/',
    requiredDepartments: ['Bilgisayar Mühendisliği', 'Yönetim Bilişim Sistemleri', 'Yazılım Mühendisliği', 'Veri Bilimi'],
    requiredYears: [2, 3, 4],
    minGPA: 0.0,
    requiredSkills: ['python', 'javascript', 'git_github', 'problem_cozme', 'communication'],
    requiredDocuments: ['cv', 'portfolio', 'motivasyon_mektubu'],
    difficulty: 'Zor',
    careerImpact: 10,
    aiBrief: '• Küresel açık kaynak projelerinde çalışma tecrübesi.\n• Dolar bazlı Google öğrenci desteği ve burs imkanı.\n• CV’de dünya çapında geçerli bir referans etiketi.\n• Başarı için detaylı bir kodlama teklif mektubu (proposal) hazırlanması istenir.'
  },
  {
    id: 'opp-7',
    title: 'Sabancı Holding Horizon İş Fikirleri Yarışması',
    company: 'Sabancı Holding Araştırma ve Geliştirme Ofisi',
    category: 'yarışma',
    source: 'Sabancı Kariyer İlanları',
    deadline: '2026-06-20', // 9 days remaining (Orta Risk)
    isOnline: false,
    location: 'Sabancı Center Levent, İstanbul',
    description: 'Üniversiteli genç girişimcilerin sürdürülebilirlik, fintek, yeni nesil veri analitiği ve iklim teknolojileri alanındaki yenilikçi iş modellerini sundukları, Sabancı AR-GE mentorlarının desteklediği hızlandırma ve sunum yarışmasıdır.',
    originalUrl: 'https://www.sabanci.com/',
    requiredDepartments: ['Yönetim Bilişim Sistemleri', 'İşletme', 'Endüstri Mühendisliği', 'Bilgisayar Mühendisliği'],
    requiredYears: [3, 4],
    minGPA: 2.5,
    requiredSkills: ['presentation', 'liderlik', 'problem_cozme', 'power_bi', 'excel'],
    requiredDocuments: ['cv', 'linkedin_opt'],
    difficulty: 'Orta',
    careerImpact: 8,
    aiBrief: '• Girişimcilik fikirlerini holding yöneticilerine sunma fırsatı.\n• Sabancı Holding Kuluçka Merkezi’nde ücretsiz ofis ve teknik altyapı imkanı.\n• Derece elde eden adaylara Sabancı Holding bünyesindeki şirketlerde MT olarak öncelik.\n• Sunum slaytlarının ve finansal fizibilite dosyalarının sisteme tam yüklenmesi gerekir.'
  },
  {
    id: 'opp-8',
    title: 'Global AI Hub NLP Workshop & Proje Sertifikasyonu',
    company: 'Global AI Hub',
    category: 'sertifika',
    source: 'Global AI Hub Platform',
    deadline: '2026-07-02', // 21 days remaining (Düşük Risk)
    isOnline: true,
    location: 'Uzaktan',
    description: 'Yapay zekâ ve Doğal Dil İşleme (NLP) dünyasına giriş yapmak isteyen adaylar için tasarlanmış, Hugging Face Hub kütüphanelerini, prompt mühendisliğini ve temel duygu analizi modellerini işleyen teorik+pratik atölye serisidir.',
    originalUrl: 'https://globalaihub.com/',
    requiredDepartments: [],
    requiredYears: [1, 2, 3, 4],
    minGPA: 0.0,
    requiredSkills: ['python', 'nlp', 'prompt_engineering', 'llm_kullanimi'],
    requiredDocuments: ['cv'],
    difficulty: 'Kolay',
    careerImpact: 6,
    aiBrief: '• NLP temellerini ve modern transformer yapılarını öğretir.\n• Kısa süreli (3 gün) yoğun pratik bootcamp.\n• Eğitim sonunda tamamlanan proje reposuna göre akredite sertifika düzenlenir.\n• Giriş seviyesindeki veri meraklıları için uygundur.'
  },
  {
    id: 'opp-9',
    title: 'Patika.dev Full-Stack Bootcamp 2026 (İş Garantili)',
    company: 'Patika.dev & ACME Holding',
    category: 'sertifika',
    source: 'Patika.dev Açık İlanlar',
    deadline: '2026-07-28', // 16 days remaining
    isOnline: true,
    location: 'Uzaktan / Hibrit (İstanbul kapanış)',
    description: 'React, Node.js ve veritabanı temellerini 14 haftada işe hazır seviyede işleyen, mentor eşliğinde ilerlenen yoğun bootcamp. Mezunlar; başarı kriterlerini karşıladığı takdirde partner teknoloji şirketlerinde doğrudan mülakata yönlendirilir.',
    originalUrl: 'https://patika.dev/',
    requiredDepartments: ['Bilgisayar Mühendisliği', 'Yönetim Bilişim Sistemleri', 'Yazılım Mühendisliği', 'Veri Bilimi'],
    requiredYears: [2, 3, 4],
    minGPA: 2.2,
    requiredSkills: ['javascript', 'react', 'git_github', 'html_css', 'problem_cozme'],
    requiredDocuments: ['cv', 'motivasyon_mektubu'],
    difficulty: 'Orta',
    careerImpact: 8,
    aiBrief: '• 14 haftalık mentorlu full-stack programı.\n• Haftalık canlı ders + bireysel proje yükümlülüğü.\n• Başarı kriterleri: minimum %80 devamlılık ve bitirme projesi.\n• İş garantisi: kabul sonrası partner mülakat yönlendirmesi.'
  },
  {
    id: 'opp-10',
    title: 'Google Developer Groups DevFest Türkiye 2026',
    company: 'GDG Türkiye',
    category: 'akademik',
    source: 'GDG Meetup Duyuruları',
    deadline: '2026-08-15', // 34 days remaining
    isOnline: false,
    location: 'İstanbul Teknopark, İstanbul',
    description: 'Yapay zekâ, cloud ve web teknolojilerinde uzman konuşmacıları bir araya getiren, workshop\'lar ve network oturumlarıyla günlük geliştirici topluluğu buluşması. Öğrencilere ücretsiz kontenjan ayrılmıştır; katılım sertifikası verilir.',
    originalUrl: 'https://gdg.community.dev/',
    requiredDepartments: [],
    requiredYears: [1, 2, 3, 4],
    minGPA: 0.0,
    requiredSkills: [],
    requiredDocuments: ['cv'],
    difficulty: 'Kolay',
    careerImpact: 5,
    aiBrief: '• Tek gün, çok paralel oturum ve workshop.\n• Öğrenci kontenjanı ücretsiz; önceden kayıt zorunlu.\n• Katılım sertifikası + network fırsatı.\n• Konuşmacılara canlı soru için GDG etiketiyle başvur.'
  },
  {
    id: 'opp-11',
    title: 'Garaj DevOps Hackathon 2026',
    company: 'Garaj Teknoloji Topluluğu',
    category: 'hackathon',
    source: 'Garaj Topluluk İlanları',
    deadline: '2026-08-05', // 24 days remaining
    isOnline: true,
    location: 'Uzaktan / Final İstanbul',
    description: 'CI/CD, container orkestrasyon ve bulut altyapı temalı 36 saatlik hackathon. Takımlar; verilen altyapı senaryosu üzerinde otomasyon çözümü geliştirir. Dereceye giren takımlara bulut kredisi ve staj mülakatı hakkı tanınır.',
    originalUrl: 'https://garaj.io/',
    requiredDepartments: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Yönetim Bilişim Sistemleri'],
    requiredYears: [2, 3, 4],
    minGPA: 2.5,
    requiredSkills: ['git_github', 'linux_bash', 'docker', 'problem_cozme', 'takim_calismasi'],
    requiredDocuments: ['cv', 'portfolio'],
    difficulty: 'Zor',
    careerImpact: 9,
    aiBrief: '• 36 saatlik DevOps odaklı kodlama maratonu.\n• Takım: 2–4 kişi, en az 1 bulut deneyimli üye önerilir.\n• Dereceye girenlere bulut kredisi + staj mülakatı.\n• Hazır boilerplate (Terraform/Helm) işini hızlandırır.'
  }
];
