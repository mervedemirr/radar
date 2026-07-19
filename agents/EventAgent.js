/**
 * agents/EventAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Akademik ve sosyal etkinlikleri tarayan crawler agent.
 *
 * Provider'lar bu dosyaya doğrudan import EDİLMEZ.
 * ProviderRegistry hangi Provider'ların 'etkinlik' kategorisinde
 * kayıtlı olduğunu otomatik belirler. Yeni bir etkinlik Provider'ı
 * eklemek için yalnızca agents/providers/ klasörüne dosya atın.
 */
import { CrawlerAgent } from './CrawlerAgent.js';
import { providerRegistry } from './ProviderRegistry.js';
import { OpportunityPipeline } from './OpportunityPipeline.js';
import { SchemaValidationStage } from './SchemaValidationStage.js';
import { AIValidatorStage } from './AIValidatorStage.js';
import { DuplicateCheckStage } from './DuplicateCheckStage.js';
import { DeadlineCheckStage } from './DeadlineCheckStage.js';
import { DatabaseSaveStage } from './DatabaseSaveStage.js';

export class EventAgent extends CrawlerAgent {
  constructor() {
    super('Event Crawler Agent', 'etkinlik');
  }

  /**
   * ProviderRegistry'den 'etkinlik' kategorisine kayıtlı tüm Provider'ları alır,
   * ham veriyi çeker, normalize eder ve Opportunity Pipeline'dan geçirir.
   */
  async execute(context) {
    const allOpportunities = [];

    // Dinamik Provider listesi — yeni Provider eklendiğinde burayı değiştirmeniz gerekmez
    const providers = providerRegistry.getProvidersForCategory('etkinlik');

    if (providers.length === 0) {
      this.log('UYARI: Etkinlik kategorisinde kayıtlı Provider bulunamadı. Varsayılan mock veri üretiliyor.');
      return this._runMockFallback(context);
    }

    // Fırsat işleme boru hattını (Pipeline) hazırla
    const pipeline = new OpportunityPipeline()
      .addStage(new SchemaValidationStage())
      .addStage(new AIValidatorStage())
      .addStage(new DuplicateCheckStage())
      .addStage(new DeadlineCheckStage())
      .addStage(new DatabaseSaveStage());

    for (const provider of providers) {
      this.log(`Sağlayıcı (Provider) başlatılıyor: ${provider.name}`);
      try {
        // 1. connect() — Yapılandırma ve bağlantı hazırlıkları
        await provider.connect(context);

        if (!provider.isActive) {
          this.log(`Bilgi: '${provider.name}' pasif veya API anahtarı eksik olduğu için atlanıyor.`);

          // Kaynak aktif ama API anahtarı yoksa → mock fallback
          if (provider.config?.isActive) {
            this.log(`UYARI: '${provider.name}' için kurtarma (fallback) mock verileri dahil ediliyor.`);
            const fallbackData = provider.generateMockData?.() ?? [];
            const processed = await pipeline.execute(fallbackData, {
              db: context.db,
              log: (msg) => this.log(msg),
              provider,
            });
            allOpportunities.push(...processed);
          }
          continue;
        }

        // 2. fetch() — Ham veri çekimi
        const rawData = await provider.fetch();

        // 3. normalize() — Ortak modele eşleme
        const normalized = provider.normalize(rawData);

        // 4. Pipeline çalıştırma
        const processed = await pipeline.execute(normalized, {
          db: context.db,
          log: (msg) => provider.log(msg),
          provider,
        });

        // 5. disconnect() — Metrik güncellemeleri ve kapanış
        await provider.disconnect(true, false);

        allOpportunities.push(...processed);

      } catch (error) {
        this.log(`HATA: Sağlayıcı '${provider.name}' yürütülürken hata: ${error.message}`);
        await provider.disconnect(false, true);

        // Hata durumunda mock fallback
        this.log(`UYARI: '${provider.name}' hatası sebebiyle kurtarma (mock) verileri boru hattına gönderiliyor.`);
        const fallbackData = provider.generateMockData?.() ?? [];
        const processed = await pipeline.execute(fallbackData, {
          db: context.db,
          log: (msg) => this.log(msg),
          provider,
        });
        allOpportunities.push(...processed);
      }
    }

    return allOpportunities;
  }

  /** Hiç Provider yüklü değilse basit mock verilerle çalışmaya devam et */
  async _runMockFallback(context) {
    return [
      {
        title: 'Global AI Summit Istanbul 2026',
        company: 'AI Association Turkey',
        category: 'etkinlik',
        source: 'Fallback',
        deadline: '2026-11-05',
        location: 'İstanbul',
        isOnline: false,
        description: 'Varsayılan etkinlik mock verisi.',
        minGPA: 0.0, requiredSkills: [], requiredDocuments: [],
        difficulty: 'Kolay', careerImpact: 5,
      },
    ];
  }
}
