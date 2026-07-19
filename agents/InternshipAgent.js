/**
 * agents/InternshipAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Staj (internship) ilanlarını tarayan crawler agent.
 *
 * Provider'lar bu dosyaya doğrudan import EDİLMEZ.
 * ProviderRegistry hangi Provider'ların 'staj' kategorisinde
 * kayıtlı olduğunu otomatik belirler.
 * Yeni bir staj Provider'ı eklemek için yalnızca agents/providers/ klasörüne dosya atın.
 */
import { CrawlerAgent } from './CrawlerAgent.js';
import { providerRegistry } from './ProviderRegistry.js';
import { OpportunityPipeline } from './OpportunityPipeline.js';
import { SchemaValidationStage } from './SchemaValidationStage.js';
import { AIValidatorStage } from './AIValidatorStage.js';
import { DuplicateCheckStage } from './DuplicateCheckStage.js';
import { DeadlineCheckStage } from './DeadlineCheckStage.js';
import { DatabaseSaveStage } from './DatabaseSaveStage.js';

export class InternshipAgent extends CrawlerAgent {
  constructor() {
    super('Internship Crawler Agent', 'staj');
  }

  async execute(context) {
    const allOpportunities = [];
    const providers = providerRegistry.getProvidersForCategory('staj');

    if (providers.length === 0) {
      this.log('UYARI: Staj kategorisinde kayıtlı Provider bulunamadı. Varsayılan mock veri üretiliyor.');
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
        title: 'Aselsan Yazılım Geliştirme Staj Programı',
        company: 'Aselsan',
        category: 'staj',
        source: 'Aselsan Kariyer',
        deadline: '2026-09-10',
        location: 'Ankara',
        isOnline: false,
        description: 'Aselsan bünyesinde gömülü sistemler, C++ ve savunma sanayi teknolojilerinde staj yapma fırsatı.',
        minGPA: 3.0,
        requiredSkills: ['cpp', 'linux', 'git'],
        requiredDocuments: ['cv', 'transcript'],
        difficulty: 'Zor',
        careerImpact: 9,
      },
      {
        title: 'Getir Frontend Engineer Intern',
        company: 'Getir',
        category: 'staj',
        source: 'LinkedIn',
        deadline: '2026-08-25',
        location: 'Uzaktan / Online',
        isOnline: true,
        description: 'React, TypeScript ve modern CSS pratikleri ile web arayüz geliştirmesine katkıda bulunacak stajyer arayışı.',
        minGPA: 2.5,
        requiredSkills: ['react', 'typescript', 'css'],
        requiredDocuments: ['cv'],
        difficulty: 'Orta',
        careerImpact: 8,
      }
    ];
  }
}
