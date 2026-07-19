/**
 * agents/SourceManager.js
 * ─────────────────────────────────────────────────────────────────
 * Veri kaynaklarını (API, RSS, Scraper vb.) merkezi olarak yöneten sınıf.
 * Yeni kaynakların eklenmesi, aktiflik durumları ve tarama metrikleri bu yapı üzerinden yönetilir.
 */
export class SourceManager {
  constructor() {
    this.sources = [];
    this.initializeDefaultSources();
  }

  /**
   * Sisteme yeni bir veri kaynağı ekler.
   * "Yeni kaynaklar eklemek yalnızca bu yapı üzerinden mümkün olsun."
   */
  registerSource(source) {
    // Aynı ID ile kayıtlı kaynak varsa işlemi atla (idempotent kayıt)
    if (source.id && this.sources.find(s => s.id === source.id)) {
      console.log(`[SourceManager] Kaynak zaten mevcut, kayıt atlandı: "${source.id}"`);
      return this.sources.find(s => s.id === source.id);
    }

    // Zorunlu alan doğrulamaları
    const requiredFields = ['name', 'category', 'type', 'url'];
    for (const field of requiredFields) {
      if (!source[field]) {
        throw new Error(`[SourceManager] Eksik zorunlu alan: '${field}'`);
      }
    }

    // Geçerli kategori kontrolü
    const validCategories = ['staj', 'burs', 'hackathon', 'etkinlik'];
    if (!validCategories.includes(source.category)) {
      throw new Error(`[SourceManager] Geçersiz kategori: '${source.category}'. Geçerli olanlar: ${validCategories.join(', ')}`);
    }

    // Geçerli tip kontrolü (API, RSS, Scraping)
    const validTypes = ['api', 'rss', 'scraping'];
    if (!validTypes.includes(source.type?.toLowerCase())) {
      throw new Error(`[SourceManager] Geçersiz tip: '${source.type}'. Geçerli olanlar: ${validTypes.join(', ')}`);
    }

    // Geçerli öncelik kontrolü (High, Medium, Low)
    const validPriorities = ['high', 'medium', 'low'];
    const priority = source.priority?.toLowerCase() || 'medium';
    if (!validPriorities.includes(priority)) {
      throw new Error(`[SourceManager] Geçersiz öncelik derecesi: '${priority}'`);
    }

    const newSource = {
      id: source.id || `src-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: source.name,
      category: source.category,
      type: source.type.toLowerCase(),
      url: source.url,
      authType: source.authType || 'none', // 'none' | 'api_key' | 'oauth2' | 'bearer'
      requiresApiKey: source.requiresApiKey !== undefined ? Boolean(source.requiresApiKey) : false,
      cadence: source.cadence || '180 dk',
      isActive: source.isActive !== false,
      priority,
      timeoutMs: source.timeoutMs !== undefined ? Number(source.timeoutMs) : 5000,
      retryCount: source.retryCount !== undefined ? Number(source.retryCount) : 3,
      lastScanDate: source.lastScanDate || null,
      lastSuccessDate: source.lastSuccessDate || null,
      errorCount: source.errorCount || 0
    };

    this.sources.push(newSource);
    console.log(`[SourceManager] Yeni kaynak tescil edildi: "${newSource.name}" (Kategori: ${newSource.category}, Tip: ${newSource.type})`);
    return newSource;
  }

  /**
   * Tüm kayıtlı kaynakları listeler.
   */
  getSources() {
    return this.sources;
  }

  /**
   * Belirtilen kimlikteki kaynağı döndürür.
   */
  getSource(id) {
    return this.sources.find(s => s.id === id);
  }

  /**
   * Kaynağın aktiflik durumunu günceller.
   */
  toggleSource(id, isActive) {
    const source = this.getSource(id);
    if (!source) {
      throw new Error(`[SourceManager] Belirtilen kaynak bulunamadı: ID = ${id}`);
    }
    source.isActive = isActive;
    console.log(`[SourceManager] Kaynak durumu güncellendi: "${source.name}" -> ${source.isActive ? 'Aktif' : 'Pasif'}`);
    return source;
  }

  /**
   * Tarama işlemine ait istatistiksel metrikleri günceller.
   */
  updateScanMetrics(id, isSuccess, hasError = false) {
    const source = this.getSource(id);
    if (source) {
      const now = new Date().toISOString();
      source.lastScanDate = now;
      if (isSuccess) {
        source.lastSuccessDate = now;
        source.errorCount = 0;
      }
      if (hasError) {
        source.errorCount++;
      }
    }
  }

  /**
   * Şablon/Test verileriyle başlangıç tescillerini yapar.
   * "Yeni kaynaklar eklemek yalnızca bu yapı üzerinden mümkün olsun."
   */
  initializeDefaultSources() {
    this.registerSource({
      id: 'eventbrite-api',
      name: 'Eventbrite API',
      category: 'etkinlik',
      type: 'api',
      url: 'https://www.eventbriteapi.com/v3/events',
      authType: 'bearer',
      requiresApiKey: true,
      cadence: '60 dk',
      isActive: true,
      priority: 'high',
      timeoutMs: 10000,
      retryCount: 4,
    });

    this.registerSource({
      id: 'meetup-api',
      name: 'Meetup API',
      category: 'etkinlik',
      type: 'api',
      url: 'https://api.meetup.com/find/usermetups',
      authType: 'oauth2',
      requiresApiKey: true,
      cadence: '180 dk',
      isActive: true,
      priority: 'medium',
      timeoutMs: 5000,
      retryCount: 3,
    });

    this.registerSource({
      id: 'jooble-api',
      name: 'Jooble API',
      category: 'staj',
      type: 'api',
      url: 'https://jooble.org/api/jobs',
      authType: 'api_key',
      requiresApiKey: true,
      cadence: '15 dk',
      isActive: true,
      priority: 'high',
      timeoutMs: 8000,
      retryCount: 3,
    });

    this.registerSource({
      id: 'careerjet-api',
      name: 'Careerjet API',
      category: 'staj',
      type: 'api',
      url: 'http://public.api.careerjet.net/search',
      authType: 'none',
      requiresApiKey: false,
      cadence: '60 dk',
      isActive: true,
      priority: 'medium',
      timeoutMs: 5000,
      retryCount: 2,
    });

    this.registerSource({
      id: 'devpost-sc',
      name: 'Devpost Hackathons',
      category: 'hackathon',
      type: 'scraping',
      url: 'https://devpost.com/hackathons',
      authType: 'none',
      requiresApiKey: false,
      cadence: '180 dk',
      isActive: true,
      priority: 'high',
      timeoutMs: 15000,
      retryCount: 5,
    });

    this.registerSource({
      id: 'tubitak-bideb-rss',
      name: 'TÜBİTAK BİDEB RSS',
      category: 'burs',
      type: 'rss',
      url: 'https://www.tubitak.gov.tr/tr/burslar/rss.xml',
      authType: 'none',
      requiresApiKey: false,
      cadence: '30 dk',
      isActive: true,
      priority: 'medium',
      timeoutMs: 5000,
      retryCount: 3,
    });
  }
}

// Singleton olarak dışa aktaralım
export const sourceManager = new SourceManager();
