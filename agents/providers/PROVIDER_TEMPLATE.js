/**
 * agents/providers/PROVIDER_TEMPLATE.js
 * ─────────────────────────────────────────────────────────────────
 * YENİ PROVIDER OLUŞTURMA ŞABLONU
 * ─────────────────────────────────────────────────────────────────
 *
 * KULLANIM:
 *   1. Bu dosyayı kopyalayın:  cp PROVIDER_TEMPLATE.js MyServiceProvider.js
 *   2. Sınıf adını değiştirin: MyServiceProvider
 *   3. static metadata { ... } bloğunu doldurun.
 *   4. fetch() ve normalize() metodlarını uygulayın.
 *   5. generateMockData() ile fallback verileri ekleyin.
 *   6. Dosyayı kaydedin. Başka hiçbir yerde değişiklik yapmanıza gerek yok.
 *
 * ProviderRegistry bu dosyayı otomatik olarak keşfeder:
 *   - SourceManager'a kaydeder (Admin Panel'de görünür)
 *   - İlgili Agent'a (kategori bazlı) bağlar
 *   - Pipeline'a dahil eder
 *   - Scheduler ile çalıştırır
 */
import { BaseProvider } from '../BaseProvider.js';

export class MyServiceProvider extends BaseProvider {
  /**
   * Provider Metadata
   * Bu blok ProviderRegistry tarafından okunur.
   * Doğru doldurmanız yeterli — geri kalan her şey otomatiktir.
   */
  static metadata = {
    // ────────────────────────────────────────────────────────────
    // ZORUNLU ALANLAR
    // ────────────────────────────────────────────────────────────
    sourceId:       'myservice-api',          // Benzersiz kaynak ID (kebab-case önerilir)
    name:           'MyService',              // Kod içi kısa ad
    displayName:    'MyService API',          // Admin Panel'de görünecek ad

    /** Hangi Agent bu Provider'ı kullanacak?
     *  'staj'      → InternshipAgent
     *  'burs'      → ScholarshipAgent
     *  'etkinlik'  → EventAgent
     *  'hackathon' → HackathonAgent
     */
    category:       'etkinlik',

    type:           'api',                    // 'api' | 'rss' | 'scraping'
    url:            'https://api.myservice.com/v1/events',

    // ────────────────────────────────────────────────────────────
    // KİMLİK DOĞRULAMA
    // ────────────────────────────────────────────────────────────
    authType:       'api_key',                // 'none' | 'api_key' | 'oauth2' | 'bearer'
    requiresApiKey: true,
    /** .env dosyasında aranacak değişken adı.
     *  Örn: 'MYSERVICE_API_KEY' → process.env.MYSERVICE_API_KEY
     *  Bu değişken BaseProvider.connect() tarafından otomatik yüklenir.
     */
    envKeyName:     'MYSERVICE_API_KEY',

    // ────────────────────────────────────────────────────────────
    // ZAMANLAMA & PERFORMANS
    // ────────────────────────────────────────────────────────────
    cadence:        '60 dk',                  // Tarama sıklığı (bilgilendirme amaçlı)
    priority:       'medium',                 // 'high' | 'medium' | 'low'
    timeoutMs:      8000,                     // HTTP zaman aşımı (ms)
    retryCount:     3,                        // Başarısız istekte yeniden deneme sayısı
    isActive:       true,                     // false yaparak geçici olarak devre dışı bırakabilirsiniz
  };

  constructor() {
    super(MyServiceProvider.metadata.sourceId, MyServiceProvider.metadata.name);
  }

  /**
   * API'den ham verileri çeker.
   * this.apiKey → .env'den otomatik yüklenir (connect() tarafından)
   * this.fetchWithRetryAndTimeout() → retry + timeout destekli HTTP yardımcısı
   */
  async fetch() {
    this.log('Veriler çekiliyor...');

    const data = await this.fetchWithRetryAndTimeout(MyServiceProvider.metadata.url, {
      headers: {
        'Authorization': `ApiKey ${this.apiKey}`,
        'Accept': 'application/json',
      },
    });

    return data; // ham API yanıtı — normalize() bunu işleyecek
  }

  /**
   * Ham API yanıtını Radar Opportunity modeline dönüştürür.
   * Her kayıt aşağıdaki alanları içermelidir (zorunlular yıldızla işaretli):
   *
   *   * title          (string)  - İlan başlığı
   *   * company        (string)  - Şirket / organizasyon adı
   *   * category       (string)  - 'staj' | 'burs' | 'etkinlik' | 'hackathon'
   *   * source         (string)  - Kaynak adı
   *   * deadline       (string)  - 'YYYY-MM-DD' formatında son başvuru tarihi
   *   * isOnline       (boolean)
   *   * location       (string)
   *   * description    (string)
   *     originalUrl    (string)  - Kaynak URL
   *     minGPA         (number)  - Minimum GPA (0.0 = yok)
   *     requiredSkills (string[])
   *     requiredDocuments (string[])
   *     careerImpact   (number)  - 1-10
   *     difficulty     (string)  - 'Kolay' | 'Orta' | 'Zor'
   */
  normalize(rawData) {
    const items = rawData.results || rawData.items || rawData.data || rawData || [];

    return items.map((item, index) => ({
      id:               `myservice-${item.id || index}`,
      title:            item.title || item.name || 'Başlıksız İlan',
      company:          item.company || item.organizer || 'Bilinmiyor',
      category:         MyServiceProvider.metadata.category,
      source:           MyServiceProvider.metadata.displayName,
      deadline:         item.deadline || item.end_date || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      isOnline:         item.is_online || item.remote || false,
      location:         item.location || item.city || 'Belirtilmedi',
      description:      item.description || item.summary || '',
      originalUrl:      item.url || item.link || null,
      sourceUrl:        item.url || item.link || null,
      minGPA:           item.min_gpa || 0.0,
      requiredSkills:   item.skills || [],
      requiredDocuments:item.documents || ['cv'],
      requiredDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
      requiredYears:    [1, 2, 3, 4],
      careerImpact:     item.career_impact || 6,
      difficulty:       'Orta',
      isActive:         true,
    }));
  }

  /**
   * API anahtarı bulunmadığında veya hata durumunda kullanılacak mock veriler.
   * Geliştirme ve test ortamlarında pipeline'ın çalışır durumda kalmasını sağlar.
   */
  generateMockData() {
    return [
      {
        title:            'MyService Örnek İlanı #1',
        company:          'Örnek Şirket A',
        category:         MyServiceProvider.metadata.category,
        source:           MyServiceProvider.metadata.displayName,
        deadline:         new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0],
        isOnline:         true,
        location:         'Uzaktan / Online',
        description:      'Bu mock veri, gerçek API bağlantısı olmadığında pipeline\'ın çalışır kalması için üretilmiştir.',
        minGPA:           0.0,
        requiredSkills:   [],
        requiredDocuments:[],
        difficulty:       'Kolay',
        careerImpact:     5,
      },
    ];
  }
}
