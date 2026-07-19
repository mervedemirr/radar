/**
 * agents/ProviderRegistry.js
 * ─────────────────────────────────────────────────────────────────
 * Provider Otomatik Keşif ve Kayıt Sistemi.
 *
 * ÇALIŞMA PRENSİBİ:
 *  1. agents/providers/ klasöründeki tüm *Provider.js dosyalarını tarar.
 *  2. Her Provider'ın static metadata { ... } nesnesini okur.
 *  3. SourceManager'a otomatik kayıt yapar (Admin Panel'de görünür).
 *  4. Provider örneklerini kategori bazlı gruplandırır.
 *     Böylece InternshipAgent, EventAgent vb. doğru Provider'ları alır.
 *
 * YENİ PROVIDER EKLEME:
 *  → agents/providers/MyNewProvider.js dosyası oluşturun.
 *  → static metadata { ... } bloğunu doldurun.
 *  → BU DOSYADA veya başka herhangi bir yerde değişiklik YAPMAYINız.
 */
import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceManager } from './SourceManager.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROVIDERS_DIR = join(__dirname, 'providers');

export class ProviderRegistry {
  constructor() {
    /** @type {Map<string, import('./BaseProvider.js').BaseProvider[]>} */
    this.byCategory = new Map(); // 'etkinlik' → [EventbriteProvider, MeetupProvider, ...]
    /** @type {Map<string, Function>}  */
    this.bySourceId = new Map();  // 'eventbrite-api' → EventbriteProvider class
    this._initialized = false;
  }

  /**
   * providers/ klasöründeki tüm Provider dosyalarını dinamik olarak yükler.
   * Bu metod server başlangıcında bir kez çağrılır.
   */
  async initialize() {
    if (this._initialized) return;

    let files;
    try {
      files = await readdir(PROVIDERS_DIR);
    } catch (err) {
      console.warn(`[ProviderRegistry] providers/ klasörü okunamadı (${PROVIDERS_DIR}): ${err.message}`);
      this._initialized = true;
      return;
    }

    // Yalnızca *Provider.js uzantılı dosyaları al, PROVIDER_TEMPLATE.js gibi şablonları atla
    const providerFiles = files.filter(
      f => f.endsWith('Provider.js') && !f.startsWith('PROVIDER_TEMPLATE')
    );

    for (const file of providerFiles) {
      try {
        const filePath = join(PROVIDERS_DIR, file);
        const fileUrl = pathToFileURL(filePath).href;
        const module = await import(fileUrl);

        // Modülden Provider sınıfını bul (default veya named export)
        const ProviderClass = Object.values(module).find(
          val => typeof val === 'function' && val.metadata && val.metadata.sourceId
        );

        if (!ProviderClass) {
          console.warn(`[ProviderRegistry] ${file} dosyasında geçerli static metadata bulunamadı. Atlanıyor.`);
          continue;
        }

        const meta = ProviderClass.metadata;
        this._registerProviderClass(ProviderClass, meta, file);

      } catch (err) {
        console.error(`[ProviderRegistry] Provider yüklenirken hata (${file}): ${err.message}`);
      }
    }

    this._initialized = true;
    console.log(`[ProviderRegistry] Toplam ${this.bySourceId.size} provider yüklendi.`);
  }

  /**
   * Bir Provider sınıfını registry'e ekler ve SourceManager'a kaydeder.
   * @private
   */
  _registerProviderClass(ProviderClass, meta, fileName) {
    const category = meta.category;

    // SourceManager'a kaydet (eğer zaten kayıtlı değilse)
    const existingSource = sourceManager.getSource(meta.sourceId);
    if (!existingSource) {
      try {
        sourceManager.registerSource({
          id:             meta.sourceId,
          name:           meta.displayName || meta.name,
          category:       meta.category,
          type:           meta.type,
          url:            meta.url,
          authType:       meta.authType || 'none',
          requiresApiKey: meta.requiresApiKey || false,
          cadence:        meta.cadence || '180 dk',
          isActive:       meta.isActive !== false,
          priority:       meta.priority || 'medium',
          timeoutMs:      meta.timeoutMs || 5000,
          retryCount:     meta.retryCount || 3,
        });
        console.log(`[ProviderRegistry] SourceManager'a otomatik kayıt: "${meta.displayName || meta.name}"`);
      } catch (err) {
        console.warn(`[ProviderRegistry] SourceManager kaydı başarısız (${meta.sourceId}): ${err.message}`);
      }
    } else {
      console.log(`[ProviderRegistry] Kaynak zaten mevcut, güncelleme atlandı: "${meta.sourceId}"`);
    }

    // Kategori bazlı gruplama
    if (!this.byCategory.has(category)) {
      this.byCategory.set(category, []);
    }
    this.byCategory.get(category).push(ProviderClass);

    // sourceId bazlı hızlı erişim
    this.bySourceId.set(meta.sourceId, ProviderClass);

    console.log(`[ProviderRegistry] Provider kaydedildi: "${meta.name}" → kategori: "${category}" (${fileName})`);
  }

  /**
   * Belirtilen kategorideki tüm Provider örneklerini oluşturup döndürür.
   * SourceManager'daki aktif durumuna göre filtrelenebilir.
   *
   * @param {string} category - 'staj' | 'burs' | 'etkinlik' | 'hackathon'
   * @param {boolean} [onlyActive=false] - true ise yalnızca aktif kaynaklar döner
   * @returns {import('./BaseProvider.js').BaseProvider[]}
   */
  getProvidersForCategory(category, onlyActive = false) {
    const classes = this.byCategory.get(category) || [];

    return classes
      .filter(ProviderClass => {
        if (!onlyActive) return true;
        const source = sourceManager.getSource(ProviderClass.metadata.sourceId);
        return source?.isActive !== false;
      })
      .map(ProviderClass => new ProviderClass());
  }

  /**
   * Tüm yüklü Provider sınıflarını döndürür.
   * @returns {Function[]}
   */
  getAllProviderClasses() {
    return [...this.bySourceId.values()];
  }

  /**
   * Belirtilen sourceId'ye sahip Provider sınıfını döndürür.
   * @param {string} sourceId
   * @returns {Function|undefined}
   */
  getProviderClass(sourceId) {
    return this.bySourceId.get(sourceId);
  }

  /**
   * Registry durumunu konsola yazdırır (debug).
   */
  printStatus() {
    console.log('[ProviderRegistry] ── Yüklü Providerlar ──────────────────');
    for (const [cat, classes] of this.byCategory.entries()) {
      const names = classes.map(c => c.metadata.name).join(', ');
      console.log(`  ${cat.padEnd(12)} → [${names}]`);
    }
    console.log('──────────────────────────────────────────────────────────');
  }
}

// Singleton — tüm sistem aynı örneği kullanır
export const providerRegistry = new ProviderRegistry();
