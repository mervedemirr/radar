/**
 * agents/BaseStage.js
 * ─────────────────────────────────────────────────────────────────
 * Fırsat boru hattı (Opportunity Pipeline) aşamaları için temel sınıf.
 */
export class BaseStage {
  /**
   * @param {string} name - Aşama adı
   */
  constructor(name) {
    this.name = name;
  }

  /**
   * Aşamayı çalıştıran soyut (abstract) metot.
   * @param {Array} opportunities - İşlenecek fırsatlar listesi
   * @param {object} context - Çalışma bağlamı ({ db, log, provider, vb. })
   */
  async execute(opportunities, context) {
    throw new Error('execute() metodu alt sınıf tarafından ezilmelidir.');
  }
}
