/**
 * agents/BaseProvider.js
 * ─────────────────────────────────────────────────────────────────
 * Ortak sağlayıcı (Provider) temel sınıfı.
 * Yalnızca API bağlantısı kurma, veri çekme ve bağlantı kapama (metrik güncellemeleri)
 * gibi kaynağa özel altyapıyı barındırır.
 */
import { sourceManager } from './SourceManager.js';

export class BaseProvider {
  /**
   * @param {string} sourceId - Kaynak tescil ID'si (örn: 'eventbrite-api')
   * @param {string} name - Sağlayıcı adı
   */
  constructor(sourceId, name) {
    this.sourceId = sourceId;
    this.name = name;
    this.logs = [];
    this.config = null;
    this.db = null;
    this.isActive = false;
    this.apiKey = null;
  }

  /**
   * Sağlayıcıya özel günlük kaydı oluşturur.
   */
  log(message) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${this.name}] ${message}`;
    this.logs.push(logEntry);
    console.log(logEntry);
  }

  /**
   * Bağlantı kurar ve yapılandırmayı yükler.
   * @param {object} context - Pipeline context nesnesi ({ db })
   */
  async connect(context) {
    this.logs = []; // Her çalışmada temizle
    this.db = context.db;
    this.config = sourceManager.getSource(this.sourceId);

    if (!this.config) {
      this.log(`HATA: '${this.sourceId}' veri kaynağı bulunamadı.`);
      throw new Error(`Veri kaynağı bulunamadı: ${this.sourceId}`);
    }

    if (!this.config.isActive) {
      this.log(`Bilgi: '${this.sourceId}' kaynağı pasif. Tarama atlanıyor.`);
      this.isActive = false;
      return;
    }

    this.isActive = true;

    // API anahtarı gereksinimi kontrolü
    if (this.config.requiresApiKey) {
      // Öncelik: static metadata.envKeyName → otomatik türetilmiş isim
      const envKeyName =
        this.constructor.metadata?.envKeyName ||
        `${this.sourceId.replace('-api', '').replace(/-/g, '_').toUpperCase()}_API_KEY`;

      this.apiKey = process.env[envKeyName];

      if (!this.apiKey || this.apiKey === `MY_${envKeyName}` || this.apiKey.trim() === '') {
        this.log(`HATA: ${envKeyName} .env dosyasında yapılandırılmamış veya varsayılan değerde.`);
        this.isActive = false;
      }
    }

    if (this.isActive) {
      this.log(`Bağlantı kuruldu. Hedef URL: ${this.config.url}`);
    }
  }

  /**
   * Abstract fetch metodu. Alt sınıflar override etmelidir.
   */
  async fetch() {
    throw new Error('fetch() metodu alt sınıf tarafından ezilmelidir.');
  }

  /**
   * Abstract normalize metodu. Alt sınıflar override etmelidir.
   */
  normalize(rawData) {
    throw new Error('normalize() metodu alt sınıf tarafından ezilmelidir.');
  }

  /**
   * Bağlantıyı kapatır ve metrikleri günceller.
   */
  async disconnect(isSuccess, hasError) {
    this.log(`Bağlantı kapatılıyor. Başarı durumu: ${isSuccess}, Hata var: ${hasError}`);
    sourceManager.updateScanMetrics(this.sourceId, isSuccess, hasError);
  }

  /**
   * Ortak timeout ve retry destekli HTTP istek koşucusu.
   */
  async fetchWithRetryAndTimeout(url, options = {}) {
    const timeoutMs = this.config?.timeoutMs || 10000;
    const retryCount = this.config?.retryCount || 3;

    const fetchWithTimeout = async (targetUrl, fetchOptions) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(targetUrl, {
          ...fetchOptions,
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    };

    let lastError;
    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        const response = await fetchWithTimeout(url, options);
        if (!response.ok) {
          const bodyText = await response.text().catch(() => '');
          throw new Error(`HTTP ${response.status} ${response.statusText}: ${bodyText}`);
        }
        return await response.json();
      } catch (error) {
        lastError = error;
        this.log(`Bağlantı denemesi başarısız (${attempt + 1}/${retryCount + 1}): ${error.message}`);
        if (attempt < retryCount) {
          const delay = 1000 * (attempt + 1);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    throw lastError;
  }
}
