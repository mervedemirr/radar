/**
 * agents/BaseAgent.js
 * ─────────────────────────────────────────────────────────────────
 * Tüm backend agent/worker sınıfları için ortak temel sınıf.
 * Günlükleme (logging), durum yönetimi ve hata yakalama yeteneklerini barındırır.
 */
export class BaseAgent {
  constructor(name) {
    this.name = name;
    this.status = 'idle'; // 'idle' | 'running' | 'success' | 'error'
    this.logs = [];
  }

  /**
   * Zaman damgalı günlük kaydı oluşturur ve konsola yazdırır.
   */
  log(message) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${this.name}] ${message}`;
    this.logs.push(logEntry);
    console.log(logEntry);
  }

  /**
   * Agent işleyişini başlatan wrapper metot.
   */
  async run(context = {}) {
    this.status = 'running';
    this.logs = []; // Her çalışmada günlükleri sıfırla
    this.log('İşlem başlatılıyor...');
    try {
      const result = await this.execute(context);
      this.status = 'success';
      this.log('İşlem başarıyla tamamlandı.');
      return result;
    } catch (error) {
      this.status = 'error';
      this.log(`HATA: ${error.message}`);
      throw error;
    }
  }

  /**
   * Concrete (somut) sınıflar bu metodu override etmelidir.
   */
  async execute(context) {
    throw new Error('execute() metodu alt sınıflarda tanımlanmalıdır.');
  }
}
