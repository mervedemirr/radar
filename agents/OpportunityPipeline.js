/**
 * agents/OpportunityPipeline.js
 * ─────────────────────────────────────────────────────────────────
 * Sıralı ve esnek fırsat verisi işleme boru hattı (Opportunity Pipeline).
 * Sağlayıcılardan (Providers) gelen verileri belirlenen aşamalardan (Stages) geçirir.
 */
export class OpportunityPipeline {
  constructor() {
    this.stages = [];
  }

  /**
   * Boru hattına yeni bir işlem aşaması ekler.
   * @param {BaseStage} stage - Boru hattı aşaması örneği
   * @returns {OpportunityPipeline} this - Zincirleme çağrılar için
   */
  addStage(stage) {
    this.stages.push(stage);
    return this;
  }

  /**
   * Tüm aşamaları sırasıyla çalıştırarak fırsat verilerini işler.
   * @param {Array} opportunities - Ham veya kısmen işlenmiş fırsatlar listesi
   * @param {object} context - Aşamaların kullanacağı ortak veri/fonksiyon bağlamı
   */
  async execute(opportunities, context) {
    const log = context.log || console.log;
    log(`[OpportunityPipeline] İşlem başlatıldı. Toplam aşama sayısı: ${this.stages.length}`);

    let currentOpps = [...opportunities];

    for (const stage of this.stages) {
      log(`[OpportunityPipeline] Aşama çalıştırılıyor: '${stage.name}'`);
      try {
        currentOpps = await stage.execute(currentOpps, context);
      } catch (error) {
        log(`[OpportunityPipeline] HATA: '${stage.name}' aşamasında hata: ${error.message}`);
        throw error;
      }
    }

    log(`[OpportunityPipeline] İşlem tamamlandı. Sonuçlanan fırsat sayısı: ${currentOpps.length}`);
    return currentOpps;
  }
}
