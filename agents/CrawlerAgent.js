/**
 * agents/CrawlerAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Web veri kazıma (crawler) rollerini üstlenen agentlar için şablon sınıf.
 * Gelecekte gerçek veri kazıma mekanizmaları buraya entegre edilebilir.
 */
import { BaseAgent } from './BaseAgent.js';

export class CrawlerAgent extends BaseAgent {
  constructor(name, category) {
    super(name);
    this.category = category; // 'staj' | 'burs' | 'etkinlik' | 'hackathon'
  }

  /**
   * Varsayılan crawler akışı. Alt sınıflar generateMockData() metodunu ezerek
   * kategoriye özel taslak veriler üretebilir.
   */
  async execute(context) {
    this.log(`'${this.category}' kategorisi için veri toplama işlemi simüle ediliyor...`);
    
    // Veri toplama simülasyonu gecikmesi
    await new Promise((resolve) => setTimeout(resolve, 300));

    const drafts = this.generateMockData();
    this.log(`Fırsat havuzuna eklenmek üzere ${drafts.length} adet ham taslak fırsat üretildi.`);
    return drafts;
  }

  /**
   * Somut crawler'lar kendi kategorilerine özel test verilerini üretmek için bu metodu kullanır.
   */
  generateMockData() {
    return [];
  }
}
