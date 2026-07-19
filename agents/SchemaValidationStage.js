/**
 * agents/SchemaValidationStage.js
 * ─────────────────────────────────────────────────────────────────
 * Temel veri ve şema doğruluğunu kontrol eden boru hattı aşaması.
 */
import { BaseStage } from './BaseStage.js';

export class SchemaValidationStage extends BaseStage {
  constructor() {
    super('Schema Validation Stage');
  }

  async execute(opportunities, context) {
    const log = context.log || console.log;
    log(`[${this.name}] Şema doğrulaması başlatıldı. Toplam kayıt: ${opportunities.length}`);
    
    const validatedList = [];
    for (const opp of opportunities) {
      if (!opp.title || !opp.company) {
        log(`[${this.name}] UYARI: Başlık veya Şirket bilgisi eksik olan ilan elendi.`);
        continue;
      }
      validatedList.push(opp);
    }

    log(`[${this.name}] Şema doğrulaması tamamlandı. Uygun kayıt sayısı: ${validatedList.length}/${opportunities.length}`);
    return validatedList;
  }
}
