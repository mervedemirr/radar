/**
 * agents/HackathonAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Hackathon ve yazılım yarışmalarını tarayan crawler agent.
 *
 * Provider'lar bu dosyaya doğrudan import EDİLMEZ.
 * ProviderRegistry hangi Provider'ların 'hackathon' kategorisinde
 * kayıtlı olduğunu otomatik belirler.
 * Yeni bir hackathon Provider'ı eklemek için yalnızca agents/providers/ klasörüne dosya atın.
 */
import { CrawlerAgent } from './CrawlerAgent.js';
import { providerRegistry } from './ProviderRegistry.js';
import { OpportunityPipeline } from './OpportunityPipeline.js';
import { SchemaValidationStage } from './SchemaValidationStage.js';
import { AIValidatorStage } from './AIValidatorStage.js';
import { DuplicateCheckStage } from './DuplicateCheckStage.js';
import { DeadlineCheckStage } from './DeadlineCheckStage.js';
import { DatabaseSaveStage } from './DatabaseSaveStage.js';

export class HackathonAgent extends CrawlerAgent {
  constructor() {
    super('Hackathon Crawler Agent', 'hackathon');
  }

  async execute(context) {
    const allOpportunities = [];
    const providers = providerRegistry.getProvidersForCategory('hackathon');

    if (providers.length === 0) {
      this.log('UYARI: Hackathon kategorisinde kayıtlı Provider bulunamadı. Varsayılan mock veri üretiliyor.');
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
        title: 'Akbank Re-Imagine Hackathon 2026',
        company: 'Akbank',
        category: 'hackathon',
        source: 'Akbank Akademi',
        deadline: '2026-09-15',
        location: 'Sabancı Center / İstanbul',
        isOnline: false,
        description: 'Finansal teknolojilerde yapay zeka entegrasyonu ve sürdürülebilir bankacılık fikirleri geliştirmek üzere 48 saatlik kod maratonu.',
        minGPA: 2.0,
        requiredSkills: ['react', 'python', 'node'],
        requiredDocuments: ['cv'],
        difficulty: 'Zor',
        careerImpact: 9,
      },
      {
        title: 'Vakıfbank Fintech Hackathon',
        company: 'Vakıfbank',
        category: 'hackathon',
        source: 'Vakıfbank Kariyer',
        deadline: '2026-08-30',
        location: 'Uzaktan / Online',
        isOnline: true,
        description: 'Açık bankacılık ve dijital müşteri deneyimi üzerine yenilikçi fintech çözümleri tasarlama yarışması.',
        minGPA: 0.0,
        requiredSkills: ['flutter', 'java', 'sql'],
        requiredDocuments: [],
        difficulty: 'Orta',
        careerImpact: 8,
      }
    ];
  }
}
