/**
 * agents/ScholarshipAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Burs (scholarship) fırsatlarını tarayan crawler agent.
 *
 * Provider'lar bu dosyaya doğrudan import EDİLMEZ.
 * ProviderRegistry hangi Provider'ların 'burs' kategorisinde
 * kayıtlı olduğunu otomatik belirler.
 * Yeni bir burs Provider'ı eklemek için yalnızca agents/providers/ klasörüne dosya atın.
 */
import { CrawlerAgent } from './CrawlerAgent.js';
import { providerRegistry } from './ProviderRegistry.js';
import { OpportunityPipeline } from './OpportunityPipeline.js';
import { SchemaValidationStage } from './SchemaValidationStage.js';
import { AIValidatorStage } from './AIValidatorStage.js';
import { DuplicateCheckStage } from './DuplicateCheckStage.js';
import { DeadlineCheckStage } from './DeadlineCheckStage.js';
import { DatabaseSaveStage } from './DatabaseSaveStage.js';

export class ScholarshipAgent extends CrawlerAgent {
  constructor() {
    super('Scholarship Crawler Agent', 'burs');
  }

  async execute(context) {
    const allOpportunities = [];
    const providers = providerRegistry.getProvidersForCategory('burs');

    if (providers.length === 0) {
      this.log('UYARI: Burs kategorisinde kayıtlı Provider bulunamadı. Varsayılan mock veri üretiliyor.');
      return this.generateMockData();
    }

    const pipeline = new OpportunityPipeline()
      .addStage(new SchemaValidationStage())
      .addStage(new AIValidatorStage())
      .addStage(new DuplicateCheckStage())
      .addStage(new DeadlineCheckStage())
      .addStage(new DatabaseSaveStage());

    for (const provider of providers) {
      this.log(`Sağlayıcı (Provider) başlatılıyor: ${provider.name}`);
      try {
        await provider.connect(context);

        if (!provider.isActive) {
          this.log(`Bilgi: '${provider.name}' pasif veya API anahtarı eksik olduğu için atlanıyor.`);
          if (provider.config?.isActive) {
            this.log(`UYARI: '${provider.name}' için kurtarma (fallback) mock verileri dahil ediliyor.`);
            const fallbackData = provider.generateMockData?.() ?? [];
            const processed = await pipeline.execute(fallbackData, {
              db: context.db, log: (msg) => this.log(msg), provider,
            });
            allOpportunities.push(...processed);
          }
          continue;
        }

        const rawData = await provider.fetch();
        const normalized = provider.normalize(rawData);
        const processed = await pipeline.execute(normalized, {
          db: context.db, log: (msg) => provider.log(msg), provider,
        });
        await provider.disconnect(true, false);
        allOpportunities.push(...processed);

      } catch (error) {
        this.log(`HATA: Sağlayıcı '${provider.name}' yürütülürken hata: ${error.message}`);
        await provider.disconnect(false, true);
        this.log(`UYARI: '${provider.name}' hatası sebebiyle kurtarma (mock) verileri boru hattına gönderiliyor.`);
        const fallbackData = provider.generateMockData?.() ?? [];
        const processed = await pipeline.execute(fallbackData, {
          db: context.db, log: (msg) => this.log(msg), provider,
        });
        allOpportunities.push(...processed);
      }
    }

    return allOpportunities;
  }

  /** Provider sistemi devreye girmeden önceki mock veriler — geriye dönük uyumluluk */
  generateMockData() {
    return [
      {
        title: 'TEV Üstün Başarı Bursu',
        company: 'Türk Eğitim Vakfı',
        category: 'burs',
        source: 'TEV Resmi Sitesi',
        deadline: '2026-09-30',
        location: 'Tüm Türkiye',
        isOnline: true,
        description: 'Mühendislik, Tıp ve İdari Bilimler dallarında öğrenim gören üstün başarılı lisans öğrencilerine sağlanan aylık eğitim bursu.',
        minGPA: 3.5,
        requiredSkills: [],
        requiredDocuments: ['cv', 'transcript'],
        difficulty: 'Zor',
        careerImpact: 9,
      },
      {
        title: 'Sabancı Vakfı Eğitim Bursu Programı',
        company: 'Sabancı Vakfı',
        category: 'burs',
        source: 'Sabancı Vakfı',
        deadline: '2026-10-15',
        location: 'Tüm Türkiye',
        isOnline: true,
        description: 'Maddi imkanları kısıtlı ve akademik başarısı yüksek devlet üniversitesi öğrencilerine yönelik geri ödemesiz burs.',
        minGPA: 3.2,
        requiredSkills: [],
        requiredDocuments: ['transcript'],
        difficulty: 'Orta',
        careerImpact: 7,
      }
    ];
  }
}
