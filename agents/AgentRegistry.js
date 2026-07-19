/**
 * agents/AgentRegistry.js
 * ─────────────────────────────────────────────────────────────────
 * Agent kayıt defteri (Registry) ve koordinasyon kütüphanesi.
 * Yeni eklenen agent'ların sisteme kaydedilmesini ve boru hattı (pipeline)
 * mantığında ardışık çalıştırılmasını yönetir.
 */
import { InternshipAgent } from './InternshipAgent.js';
import { ScholarshipAgent } from './ScholarshipAgent.js';
import { EventAgent } from './EventAgent.js';
import { HackathonAgent } from './HackathonAgent.js';
import { AIValidator } from './AIValidator.js';
import { DuplicateChecker } from './DuplicateChecker.js';
import { DeadlineChecker } from './DeadlineChecker.js';
import { DatabaseWriter } from './DatabaseWriter.js';

export class AgentRegistry {
  constructor() {
    this.agents = new Map();
    this.registerDefaultAgents();
  }

  /**
   * Yeni bir agent'ı sisteme kaydeder.
   */
  register(key, agentInstance) {
    this.agents.set(key, agentInstance);
    console.log(`[AgentRegistry] Agent başarıyla kaydedildi: '${key}' -> ${agentInstance.name}`);
  }

  /**
   * Kayıtlı bir agent örneğini döndürür.
   */
  get(key) {
    return this.agents.get(key);
  }

  /**
   * Varsayılan agent mimarisini hazırlar.
   */
  registerDefaultAgents() {
    this.register('staj', new InternshipAgent());
    this.register('burs', new ScholarshipAgent());
    this.register('etkinlik', new EventAgent());
    this.register('hackathon', new HackathonAgent());
    this.register('ai-validator', new AIValidator());
    this.register('duplicate-checker', new DuplicateChecker());
    this.register('deadline-checker', new DeadlineChecker());
    this.register('database-writer', new DatabaseWriter());
  }

  /**
   * Belirtilen kategori için tam agent veri işleme boru hattını (pipeline) koordine eder.
   */
  async runPipeline(categoryKey, dbClient) {
    if (categoryKey === 'deadline-checker') {
      const deadliner = this.get('deadline-checker');
      const expiredOpps = await deadliner.run({ db: dbClient });
      return {
        success: true,
        category: categoryKey,
        processedCount: expiredOpps.length,
        writtenCount: expiredOpps.length,
        pipelineLogs: [...deadliner.logs]
      };
    }

    const crawler = this.get(categoryKey);
    const validator = this.get('ai-validator');
    const duplicator = this.get('duplicate-checker');
    const deadliner = this.get('deadline-checker');
    const writer = this.get('database-writer');

    if (!crawler) {
      throw new Error(`Kategori için tanımlı crawler agent bulunamadı: '${categoryKey}'`);
    }

    const logs = [];
    const context = { db: dbClient, opportunities: [] };

    console.log(`[AgentRegistry] Pipeline başlatıldı. Hedef kategori: ${categoryKey}`);

    // 1) Crawler - Ham Veri Üretme
    const rawOpps = await crawler.run(context);
    logs.push(...crawler.logs);

    if (rawOpps.length === 0) {
      return {
        success: true,
        category: categoryKey,
        processedCount: 0,
        writtenCount: 0,
        pipelineLogs: [...logs, `[Pipeline] Crawler veri bulamadı. Akış sonlandırılıyor.`]
      };
    }

    // 2) AI Validator - Doğrulama ve Zenginleştirme (Bypassed)
    logs.push(`[Pipeline] AI Validator atlandı (aktif değil).`);
    const validatedOpps = rawOpps;

    // 3) Duplicate Checker - Tekilleştirme (Bypassed)
    logs.push(`[Pipeline] Duplicate Checker atlandı (aktif değil).`);
    const deduplicatedOpps = validatedOpps;

    // 4) Deadline Checker - Tarih Kontrolü
    const finalOpps = await deadliner.run({ ...context, opportunities: deduplicatedOpps });
    logs.push(...deadliner.logs);

    // 5) Database Writer - Veritabanına Yazma
    let writtenCount = 0;
    if (finalOpps.length > 0) {
      const writtenResult = await writer.run({ ...context, opportunities: finalOpps });
      logs.push(...writer.logs);
      writtenCount = writtenResult.length;
    } else {
      logs.push(`[Pipeline] Yazılacak uygun yeni fırsat kalmadığından yazıcı tetiklenmedi.`);
    }

    return {
      success: true,
      category: categoryKey,
      processedCount: finalOpps.length,
      writtenCount,
      pipelineLogs: logs
    };
  }
}

// Singleton olarak dışa aktaralım
export const registry = new AgentRegistry();
