/**
 * agents/DuplicateChecker.js
 * ─────────────────────────────────────────────────────────────────
 * Çift kayıt (duplicate) engelleme motoru.
 * Aynı şirket tarafından açılan benzer başlıkta ilanların yinelenmesini engeller.
 */
import { BaseAgent } from './BaseAgent.js';

export class DuplicateChecker extends BaseAgent {
  constructor() {
    super('Duplicate Checker Agent');
  }

  async execute(context) {
    const opportunities = context.opportunities || [];
    const db = context.db;

    this.log(`Tekilleştirme kontrolü başlatıldı. Gelen ilan sayısı: ${opportunities.length}`);

    // Mevcut ilanların başlıklarını alalım (Supabase bağlıysa)
    let existingKeys = new Set();

    if (db) {
      this.log('Veritabanındaki mevcut ilan anahtarları çekiliyor...');
      const { data: dbOpps, error } = await db
        .from('opportunities')
        .select('title, company');
      
      if (!error && dbOpps) {
        dbOpps.forEach((o) => {
          const key = this.createLookupKey(o.title, o.company);
          existingKeys.add(key);
        });
        this.log(`Veritabanında ${existingKeys.size} adet mevcut ilan anahtarı indekslendi.`);
      } else {
        this.log(`UYARI: Veritabanı sorgusu başarısız oldu. Kontrole lokal devam ediliyor. Hata: ${error?.message}`);
      }
    } else {
      this.log('UYARI: Supabase bağlantısı pasif. Kontrol mock veritabanı simülasyonuyla sürdürülüyor.');
    }

    const uniqueList = [];

    for (const opp of opportunities) {
      const key = this.createLookupKey(opp.title, opp.company);
      if (existingKeys.has(key)) {
        this.log(`YİNELENEN İLAN ELENDİ: "${opp.title}" - ${opp.company} zaten sistemde kayıtlı.`);
      } else {
        this.log(`YENİ İLAN ONAYLANDI: "${opp.title}" - ${opp.company}`);
        existingKeys.add(key);
        uniqueList.push(opp);
      }
    }

    return uniqueList;
  }

  createLookupKey(title, company) {
    const normalize = (str) =>
      (str || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') // sadece harf ve rakamlar
        .trim();
    return `${normalize(title)}_${normalize(company)}`;
  }
}
