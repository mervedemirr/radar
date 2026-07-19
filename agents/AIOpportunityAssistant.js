/**
 * agents/AIOpportunityAssistant.js
 * ─────────────────────────────────────────────────────────────────
 * AI Fırsat Asistanı Servisi (AI Opportunity Assistant Service).
 * Yöneticilerin yeni ilan girişlerinde ilan metnini analiz etme, özetleme,
 * kategori tahmini, etiket üretme ve eksik alan tespiti yapmasını sağlar.
 * Veritabanı kaydı yapmaz, sadece LLM tabanlı analiz ve işleme servisidir.
 */
import { GoogleGenAI } from '@google/genai';

export class AIOpportunityAssistant {
  constructor() {
    this.name = 'AI Opportunity Assistant';
    this.modelName = 'gemini-3.5-flash';
    this._aiClient = null;
  }

  /**
   * Gemini API istemcisini tembel (lazy) olarak yükler ve yapılandırır.
   */
  get ai() {
    if (this._aiClient) return this._aiClient;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      console.warn(`[${this.name}] UYARI: GEMINI_API_KEY tanımlı değil veya varsayılan değerde. Analizler yapılamayacak.`);
      return null;
    }

    try {
      this._aiClient = new GoogleGenAI({ apiKey });
      return this._aiClient;
    } catch (err) {
      console.error(`[${this.name}] HATA: Gemini API başlatılamadı:`, err.message);
      return null;
    }
  }

  /**
   * Ham metinden yapılandırılmış bir fırsat ilanı nesnesi üretir.
   * @param {string} rawText - Ham ilan metni
   * @returns {Promise<object>} Yapılandırılmış ilan taslağı
   */
  async generateOpportunity(rawText) {
    if (!rawText?.trim()) return {};
    const client = this.ai;
    if (!client) {
      throw new Error('Gemini API istemcisi aktif değil. API anahtarını kontrol edin.');
    }

    const prompt = `Aşağıdaki ham ilan metninden burs, staj, hackathon veya etkinlik fırsat bilgilerini ayıkla ve geçerli bir JSON nesnesi olarak döndür.
    Format şu şekilde olmalı (bilinmeyen alanlar için null veya boş dizi/nesne kullan):
    {
      "title": "İlan Başlığı",
      "company": "Şirket/Kurum Adı",
      "organization": "Varsa bağlı organizasyon/organizatör",
      "category": "staj" | "burs" | "hackathon" | "etkinlik",
      "opportunityType": "Internship" | "Scholarship" | "Job" | "Event" | "Hackathon" | "Competition" | "Training" | "Conference" | "Volunteer" | "Research",
      "location": "Konum (Online / Şehir)",
      "isOnline": boolean,
      "deadline": "YYYY-MM-DD formatında son başvuru tarihi",
      "description": "Fırsatın detaylı açıklaması",
      "minGPA": number (varsa minimum GNO barajı, örn: 2.5, yoksa 0),
      "requiredSkills": ["istenen", "beceri", "isimleri"],
      "requiredDocuments": ["cv", "transcript", "portfolio" gibi gerekli belgeler],
      "requiredDepartments": ["uygun", "bölüm", "isimleri", "bilgisayar mühendisliği" vb.],
      "summary": "Fırsat için üniversite öğrencilerine yönelik 2 cümlelik, samimi ve motive edici Türkçe bir özet"
    }

    Lütfen sonucu sadece yukarıdaki JSON formatında döndür. Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama ekleme.

    Ham İlan Metni:
    ${rawText}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text.trim());
      return parsed;
    } catch (err) {
      console.error(`[${this.name}] generateOpportunity hatası:`, err.message);
      throw new Error(`İlan taslağı üretilemedi: ${err.message}`);
    }
  }

  /**
   * İlan açıklamasını daha profesyonel ve ilgi çekici hale getirir.
   * @param {string} description - İyileştirilecek açıklama
   * @returns {Promise<string>} İyileştirilmiş açıklama metni
   */
  async improveDescription(description) {
    if (!description?.trim()) return '';
    const client = this.ai;
    if (!client) {
      return description; // Fallback
    }

    const prompt = `Aşağıdaki staj/burs/hackathon/etkinlik ilanı açıklamasını daha profesyonel, akıcı, çekici ve üniversite öğrencilerinin ilgisini çekecek şekilde Türkçe olarak yeniden yaz.
    Dili samimi ama profesyonel olsun. İmla ve yazım hatalarını düzelt. Sadece iyileştirilmiş açıklamayı döndür, başka hiçbir şey yazma.

    Mevcut Açıklama:
    ${description}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      return response.text.trim();
    } catch (err) {
      console.error(`[${this.name}] improveDescription hatası:`, err.message);
      return description; // Hata durumunda orijinali dön
    }
  }

  /**
   * Fırsat başlığı ve açıklamasına göre en alakalı etiketleri (becerileri) üretir.
   * @param {string} title - Fırsat başlığı
   * @param {string} description - Fırsat açıklaması
   * @returns {Promise<string[]>} En fazla 5 adet etiket içeren dizi
   */
  async generateTags(title, description) {
    const client = this.ai;
    if (!client) {
      return [];
    }

    const prompt = `Aşağıdaki fırsat ilanı bilgilerine göre en alakalı 3 ila 5 adet etiket/beceri/kategori etiketini içeren bir JSON dizisi döndür.
    Etiketler kısa, teknik veya sektörel terimler olmalı (Örn: 'React', 'SQL', 'Finans', 'Excel', 'İngilizce').
    Sadece JSON dizisi döndür, başka açıklama yazma.

    İlan Başlığı: ${title}
    İlan Açıklaması: ${description}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text.trim());
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error(`[${this.name}] generateTags hatası:`, err.message);
      return [];
    }
  }

  /**
   * İlan başlığı ve açıklamasına göre en uygun kategoriyi tahmin eder.
   * @param {string} title - Fırsat başlığı
   * @param {string} description - Fırsat açıklaması
   * @returns {Promise<string>} 'staj' | 'burs' | 'hackathon' | 'etkinlik'
   */
  async predictCategory(title, description) {
    const client = this.ai;
    if (!client) {
      return 'staj'; // Varsayılan fallback
    }

    const prompt = `Aşağıdaki ilan başlığı ve açıklamasına göre bu fırsatın hangi kategoriye ait olduğunu tahmin et.
    Yalnızca şu dört değerden birini döndür (başka hiçbir kelime veya açıklama yazma): 'staj', 'burs', 'hackathon', 'etkinlik'.

    İlan Başlığı: ${title}
    İlan Açıklaması: ${description}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      const predicted = response.text.trim().toLowerCase();
      const validCategories = ['staj', 'burs', 'hackathon', 'etkinlik'];
      return validCategories.includes(predicted) ? predicted : 'staj';
    } catch (err) {
      console.error(`[${this.name}] predictCategory hatası:`, err.message);
      return 'staj';
    }
  }

  /**
   * Fırsat nesnesindeki eksik veya yetersiz alanları tespit eder.
   * @param {object} opportunity - Analiz edilecek fırsat nesnesi
   * @returns {Promise<object>} { missingFields: string[], explanation: string }
   */
  async detectMissingFields(opportunity) {
    const client = this.ai;
    
    // Temel alan kontrolleri (Lokal mantıkla ön kontrol)
    const missing = [];
    if (!opportunity.title?.trim()) missing.push('title');
    if (!opportunity.company?.trim()) missing.push('company');
    if (!opportunity.category?.trim()) missing.push('category');
    if (!opportunity.deadline?.trim()) missing.push('deadline');
    if (!opportunity.description?.trim()) missing.push('description');
    if (opportunity.minGPA === undefined || opportunity.minGPA === null) missing.push('minGPA');
    if (!opportunity.requiredSkills || opportunity.requiredSkills.length === 0) missing.push('requiredSkills');
    if (!opportunity.requiredDocuments || opportunity.requiredDocuments.length === 0) missing.push('requiredDocuments');

    if (!client) {
      return {
        missingFields: missing,
        explanation: 'LLM bağlantısı kurulamadığı için lokal kontroller yapıldı.'
      };
    }

    const prompt = `Aşağıdaki fırsat ilanı nesnesinde eksik veya yetersiz açıklanmış alanları analiz et ve eksik/geliştirilmesi gereken alanların listesini ve neden eksik/yetersiz olduğunu açıklayan kısa bir Türkçe gerekçeyi JSON formatında döndür.
    Format şu şekilde olmalı:
    {
      "missingFields": ["alan1", "alan2"],
      "explanation": "Detaylı Türkçe açıklama"
    }

    İlan Nesnesi:
    ${JSON.stringify(opportunity, null, 2)}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text.trim());
      // Lokal tespit edilenlerle LLM tespit ettiklerini birleştir
      const mergedFields = Array.from(new Set([...missing, ...(parsed.missingFields || [])]));
      return {
        missingFields: mergedFields,
        explanation: parsed.explanation || 'Eksik veya geliştirilmesi gereken alanlar tespit edildi.'
      };
    } catch (err) {
      console.error(`[${this.name}] detectMissingFields hatası:`, err.message);
      return {
        missingFields: missing,
        explanation: 'Yapay zeka analizi sırasında bir hata oluştu ancak temel alan eksiklikleri listelendi.'
      };
    }
  }

  /**
   * Fırsat nesnesi için üniversite öğrencilerine yönelik 2 cümlelik samimi ve motive edici bir özet yazar.
   * @param {object} opportunity - Fırsat nesnesi
   * @returns {Promise<string>} 2 cümlelik özet metin
   */
  async generateSummary(opportunity) {
    if (!opportunity) return '';
    const client = this.ai;
    if (!client) {
      return `${opportunity.title || 'Yeni Fırsat'} ilanı yayında! Son başvuru tarihi ${opportunity.deadline || 'yakında'}.`;
    }

    const prompt = `Aşağıdaki fırsat ilanı için üniversite öğrencilerine hitap eden, samimi, teşvik edici ve en fazla 2 cümlelik Türkçe bir özet yaz.
    İçerisinde başlık, şirket ve son tarih gibi önemli bilgileri barındırsın fakat kuru bir anlatım olmasın. Sadece özeti döndür.

    İlan Başlığı: ${opportunity.title}
    Şirket/Kurum: ${opportunity.company}
    Kategori: ${opportunity.category}
    Açıklama: ${opportunity.description}
    Son Başvuru Tarihi: ${opportunity.deadline}
    Gerekli Beceriler: ${opportunity.requiredSkills?.join(', ') || 'Belirtilmemiş'}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      return response.text.trim();
    } catch (err) {
      console.error(`[${this.name}] generateSummary hatası:`, err.message);
      return `${opportunity.title} (${opportunity.company}) staj/burs/etkinlik ilanı yayında. Son başvuru: ${opportunity.deadline}.`;
    }
  }

  /**
   * İlan başlığı ve açıklamasına göre Opportunity Type tahmin eder.
   * @param {string} title - Fırsat başlığı
   * @param {string} description - Fırsat açıklaması
   * @returns {Promise<string>} 'Internship' | 'Scholarship' | 'Job' | 'Event' | 'Hackathon' | 'Competition' | 'Training' | 'Conference' | 'Volunteer' | 'Research'
   */
  async predictOpportunityType(title, description) {
    const client = this.ai;
    if (!client) {
      return 'Internship'; // Varsayılan fallback
    }

    const prompt = `Aşağıdaki ilan başlığı ve açıklamasına göre bu fırsatın hangi 'Opportunity Type' kategorisine ait olduğunu tahmin et.
    Yalnızca şu değerlerden birini döndür (başka hiçbir kelime, işaret veya açıklama yazma):
    'Internship', 'Scholarship', 'Job', 'Event', 'Hackathon', 'Competition', 'Training', 'Conference', 'Volunteer', 'Research'.

    İlan Başlığı: ${title}
    İlan Açıklaması: ${description}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      const predicted = response.text.trim();
      const validTypes = [
        'Internship', 'Scholarship', 'Job', 'Event', 'Hackathon',
        'Competition', 'Training', 'Conference', 'Volunteer', 'Research'
      ];
      const matched = validTypes.find(t => t.toLowerCase() === predicted.toLowerCase());
      return matched || 'Internship';
    } catch (err) {
      console.error(`[${this.name}] predictOpportunityType hatası:`, err.message);
      return 'Internship';
    }
  }

  /**
   * Fırsat ilanı açıklaması ve opsiyonel diğer bilgilere göre 3 adet başlık önerisi sunar.
   * @param {string} description - Fırsat açıklaması
   * @param {string} [company] - Şirket/Kurum adı
   * @param {string} [category] - Fırsat kategorisi (staj, burs, vb.)
   * @returns {Promise<string[]>} Önerilen en az 3 adet başlık
   */
  async suggestTitle(description, company = '', category = '') {
    if (!description?.trim()) return [];
    const client = this.ai;
    if (!client) {
      return [`${company ? company + ' ' : ''}${category ? category.toUpperCase() + ' Fırsatı' : 'Yeni Fırsat'}`];
    }

    const prompt = `Aşağıdaki fırsat detaylarına dayanarak, üniversite öğrencilerinin ilgisini çekecek, net, profesyonel ve ilgi çekici 3 farklı Türkçe ilan başlığı öner.
    Önerileri sadece geçerli bir JSON string dizisi olarak döndür. Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.
    Örnek Çıktı: ["Yazılım Mühendisliği Staj Programı", "Geleceğin Liderleri Bursu", "Yapay Zeka Geliştirme Hackathonu"]

    Fırsat Açıklaması: ${description}
    Şirket/Kurum: ${company}
    Kategori: ${category}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text.trim());
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error(`[${this.name}] suggestTitle hatası:`, err.message);
      return [`${company ? company + ' ' : ''}${category ? category.toUpperCase() + ' Fırsatı' : 'Yeni Fırsat'}`];
    }
  }

  /**
   * İlan açıklamasını daha profesyonel, akıcı ve kurumsal bir dille Türkçe olarak yeniden oluşturur.
   * @param {string} description - İyileştirilecek açıklama metni
   * @returns {Promise<string>} Profesyonel açıklama metni
   */
  async generateProfessionalDescription(description) {
    if (!description?.trim()) return '';
    const client = this.ai;
    if (!client) {
      return description;
    }

    const prompt = `Aşağıdaki fırsat ilanı açıklamasını kurumsal, profesyonel, anlaşılır ve dilbilgisi kurallarına uygun olarak Türkçe dilinde yeniden yaz. 
    Metnin özünü ve kritik detaylarını koru, varsa yazım ve imla hatalarını düzelt. Sadece yeniden yazılan profesyonel metni döndür, başka açıklama ekleme.

    Açıklama:
    ${description}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      return response.text.trim();
    } catch (err) {
      console.error(`[${this.name}] generateProfessionalDescription hatası:`, err.message);
      return description;
    }
  }

  /**
   * Fırsat nesnesi için üniversite öğrencilerine yönelik tam 2-3 cümlelik samimi ve motive edici Türkçe bir özet üretir.
   * @param {object} opportunity - Fırsat nesnesi
   * @returns {Promise<string>} 2-3 cümlelik özet metin
   */
  async generateShortSummary(opportunity) {
    if (!opportunity) return '';
    const client = this.ai;
    if (!client) {
      return `${opportunity.title || 'Yeni Fırsat'} ilanı yayında! Son başvuru tarihi ${opportunity.deadline || 'yakında'}.`;
    }

    const prompt = `Aşağıdaki staj/burs/etkinlik ilanı için üniversite öğrencilerine hitap eden, samimi, teşvik edici ve en fazla 2-3 cümle uzunluğunda Türkçe bir özet yaz.
    Özet içinde başlık, şirket ve son başvuru tarihi gibi kritik detayları tatlı ve akıcı bir üslupla eriterek ver. Sadece özeti döndür, başka hiçbir şey yazma.

    İlan Başlığı: ${opportunity.title}
    Şirket/Kurum: ${opportunity.company}
    Kategori: ${opportunity.category}
    Açıklama: ${opportunity.description}
    Son Başvuru Tarihi: ${opportunity.deadline}
    Gerekli Beceriler: ${opportunity.requiredSkills?.join(', ') || 'Belirtilmemiş'}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      return response.text.trim();
    } catch (err) {
      console.error(`[${this.name}] generateShortSummary hatası:`, err.message);
      return `${opportunity.title} (${opportunity.company}) staj/burs/etkinlik ilanı yayında. Son başvuru: ${opportunity.deadline}.`;
    }
  }

  /**
   * İlan detaylarına dayanarak arama motorları için optimize edilmiş, en fazla 160 karakterlik bir SEO meta açıklaması üretir.
   * @param {object} opportunity - Fırsat nesnesi
   * @returns {Promise<string>} SEO açıklaması
   */
  async generateSeoDescription(opportunity) {
    if (!opportunity) return '';
    const client = this.ai;
    if (!client) {
      return `${opportunity.title || 'Fırsat'} - ${opportunity.company || 'Kurum'} staj ve burs başvuruları.`;
    }

    const prompt = `Aşağıdaki fırsat ilanına ait bilgiler doğrultusunda, arama motorları (Google vb.) için optimize edilmiş, anahtar kelimeleri içeren ve EN FAZLA 160 karakter uzunluğunda bir SEO meta açıklaması (meta description) yaz. 
    İlgi çekici olsun ve harekete geçirici mesaj (CTA) içersin. Sadece açıklamayı döndür, başka açıklama yazma.

    Başlık: ${opportunity.title}
    Şirket/Kurum: ${opportunity.company}
    Kategori: ${opportunity.category}
    Özet/Açıklama: ${opportunity.description?.substring(0, 300)}`;

    try {
      const response = await client.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      let text = response.text.trim();
      if (text.length > 160) {
        text = text.substring(0, 157) + '...';
      }
      return text;
    } catch (err) {
      console.error(`[${this.name}] generateSeoDescription hatası:`, err.message);
      return `${opportunity.title || 'Fırsat'} - ${opportunity.company || 'Kurum'} staj ve burs başvuruları.`;
    }
  }

  /**
   * Fırsat başlığı ve açıklamasına göre en alakalı 3 ila 5 adet etiket/beceri önerir.
   * @param {string} title - Fırsat başlığı
   * @param {string} description - Fırsat açıklaması
   * @returns {Promise<string[]>} En fazla 5 adet etiket içeren dizi
   */
  async suggestTags(title, description) {
    return this.generateTags(title, description);
  }

  /**
   * Admin paneli analitik verilerini analiz ederek trendleri, popüler etiketleri, en çok etkileşim alan fırsatları ve AI iyileştirme önerilerini döndürür.
   * @param {object} analyticsData - Admin paneli analitik verileri
   * @returns {Promise<object>} Analiz sonuçları ve öneriler
   */
  async generateAdminInsights(analyticsData) {
    const data = analyticsData ?? {};
    const client = this.ai;

    if (client) {
      const prompt = `Aşağıdaki admin paneli analitik verilerini analiz et. Trend kategorileri, en popüler etiketleri, en çok görüntülenen ve en çok başvurulan fırsatları yorumla. Bu verilere dayanarak sistem yöneticisi (admin) için yapay zeka tarafından önerilen stratejik ve operasyonel geliştirmeleri/aksiyon maddelerini (suggestedImprovements) çıkar.
      
      Sonucu sadece aşağıdaki JSON formatında döndür. Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.

      JSON Formatı:
      {
        "trendCategories": [
          {
            "category": "Kategori Adı",
            "trendScore": number (0-100 arası),
            "reason": "Trend skorunun Türkçe gerekçesi"
          }
        ],
        "popularTags": [
          {
            "tag": "Etiket/Beceri",
            "count": number (kullanım sıklığı),
            "trendDirection": "up" | "stable" | "down"
          }
        ],
        "mostViewed": [
          {
            "opportunityId": "id",
            "title": "İlan Başlığı",
            "company": "Şirket Adı",
            "views": number (görüntülenme sayısı)
          }
        ],
        "mostApplied": [
          {
            "opportunityId": "id",
            "title": "İlan Başlığı",
            "company": "Şirket Adı",
            "applications": number (başvuru sayısı)
          }
        ],
        "suggestedImprovements": [
          "Öneri 1 (Örn: Web Geliştirme staj ilanlarındaki başvuru oranı düşük, başvuru form adımları sadeleştirilebilir.)",
          "Öneri 2"
        ]
      }

      Analitik Veriler:
      ${JSON.stringify(data, null, 2)}`;

      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        const parsed = JSON.parse(response.text.trim());
        return parsed;
      } catch (err) {
        console.error(`[${this.name}] generateAdminInsights hatası:`, err.message);
      }
    }

    // Fallback logic
    const trendCategories = (data.categories ?? []).map(c => ({
      category: c.name || c.category || 'Belirsiz',
      trendScore: Math.min(100, Math.max(10, (c.count ?? 5) * 8)),
      reason: 'Lokal veritabanı ilan dağılımına göre trend skoru hesaplandı.'
    }));

    const popularTags = (data.tags ?? []).map(t => ({
      tag: t.name || t.tag || 'Etiket',
      count: t.count ?? 1,
      trendDirection: 'stable'
    }));

    const mostViewed = (data.views ?? []).map(v => ({
      opportunityId: v.id,
      title: v.title || 'İlan',
      company: v.company || 'Kurum',
      views: v.views ?? 0
    }));

    const mostApplied = (data.applications ?? []).map(a => ({
      opportunityId: a.id,
      title: a.title || 'İlan',
      company: a.company || 'Kurum',
      applications: a.applications ?? 0
    }));

    const suggestedImprovements = [
      'Görüntüleme sayıları yüksek fakat başvuru sayıları düşük olan fırsatların açıklamaları zenginleştirilmelidir.',
      'En popüler etiketlere sahip fırsatların sayısı artırılarak öğrenci talepleri daha iyi karşılanabilir.',
      'Sistemdeki eksik profil alanlarının tamamlanması için öğrencilere teşvik edici bildirimler gönderilebilir.'
    ];

    return {
      trendCategories,
      popularTags,
      mostViewed,
      mostApplied,
      suggestedImprovements
    };
  }
}

export const aiOpportunityAssistant = new AIOpportunityAssistant();
