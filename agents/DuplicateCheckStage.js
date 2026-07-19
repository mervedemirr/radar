/**
 * agents/DuplicateCheckStage.js
 * ─────────────────────────────────────────────────────────────────
 * Çift kayıt (duplicate) engelleme boru hattı aşaması.
 * Başlık, Şirket, Link, Son Başvuru Tarihi ve Kategori alanlarını karşılaştırarak
 * mükerrer ilanları eler. Levenshtein distance ile fuzzy matching desteği sunar.
 */
import { BaseStage } from './BaseStage.js';

export class DuplicateCheckStage extends BaseStage {
  constructor() {
    super('Duplicate Check Stage');
  }

  async execute(opportunities, context) {
    const log = context.log || console.log;
    const db = context.db;

    log(`[${this.name}] Mükerrer ilan denetimi başlatıldı. Giriş: ${opportunities.length} ilan.`);

    // 1. Veritabanındaki mevcut ilanları çek (Supabase bağlıysa)
    let existingOpps = [];
    if (db) {
      log(`[${this.name}] Veritabanındaki mevcut ilanlar indiriliyor...`);
      try {
        const { data, error } = await db
          .from('opportunities')
          .select('id, title, company, organization, source_url, original_url, deadline, category');
        
        if (!error && data) {
          existingOpps = data;
          log(`[${this.name}] Veritabanından ${existingOpps.length} adet mevcut ilan yüklendi.`);
        } else {
          log(`[${this.name}] UYARI: Veritabanı sorgusu başarısız oldu. Lokal kontrole devam ediliyor. Hata: ${error?.message}`);
        }
      } catch (err) {
        log(`[${this.name}] HATA: Veritabanına bağlanırken hata: ${err.message}. Lokal kontrole devam ediliyor.`);
      }
    } else {
      log(`[${this.name}] Bilgi: Supabase bağlantısı pasif. Yalnızca batch içi mükerrer kontrolü yapılacak.`);
    }

    const uniqueList = [];

    for (const opp of opportunities) {
      // A. Batch içi mükerrer kontrolü
      let isDuplicateBatch = false;
      let duplicateReason = '';
      for (const uOpp of uniqueList) {
        const check = this.isDuplicate(opp, uOpp);
        if (check.duplicate) {
          isDuplicateBatch = true;
          duplicateReason = check.reason;
          break;
        }
      }

      if (isDuplicateBatch) {
        log(`[${this.name}] YİNELENEN İLAN ELENDİ (Batch İçi): "${opp.title}" - ${opp.company} (${duplicateReason})`);
        continue;
      }

      // B. Veritabanı karşılaştırma kontrolü
      let isDuplicateDb = false;
      for (const exOpp of existingOpps) {
        const check = this.isDuplicate(opp, exOpp);
        if (check.duplicate) {
          isDuplicateDb = true;
          duplicateReason = check.reason;
          break;
        }
      }

      if (isDuplicateDb) {
        log(`[${this.name}] YİNELENEN İLAN ELENDİ (Veritabanı): "${opp.title}" - ${opp.company} (${duplicateReason})`);
        continue;
      }

      // C. Temiz ilan listeye eklenir
      uniqueList.push(opp);
    }

    log(`[${this.name}] Denetim tamamlandı. Temiz ilan sayısı: ${uniqueList.length}/${opportunities.length}`);
    return uniqueList;
  }

  /**
   * İki fırsatın mükerrer olup olmadığını denetler.
   */
  isDuplicate(oppA, oppB) {
    // 1. Link Karşılaştırma (Birebir eşleşme)
    const linkA = oppA.originalUrl || oppA.sourceUrl || oppA.source_url;
    const linkB = oppB.originalUrl || oppB.sourceUrl || oppB.source_url || oppB.original_url;
    if (linkA && linkB && linkA === linkB) {
      return { duplicate: true, reason: 'Link eşleşmesi' };
    }

    // 2. Kategori kontrolü (Aynı değilse mükerrer olamaz)
    if (oppA.category !== oppB.category) {
      return { duplicate: false };
    }

    // 3. Tarih kontrolü (Aynı değilse mükerrer olamaz)
    const dateA = oppA.deadline ? oppA.deadline.split('T')[0] : '';
    const dateB = oppB.deadline ? oppB.deadline.split('T')[0] : '';
    if (dateA && dateB && dateA !== dateB) {
      return { duplicate: false };
    }

    // 4. Başlık ve Şirket Bulanık (Fuzzy) Eşleşmesi
    const titleSim = this.getStringSimilarity(oppA.title, oppB.title);
    const companySim = this.getStringSimilarity(oppA.company || oppA.organization, oppB.company || oppB.organization);

    if (titleSim >= 0.85 && companySim >= 0.85) {
      return { 
        duplicate: true, 
        reason: `Fuzzy Match: Başlık %${Math.round(titleSim * 100)} - Şirket %${Math.round(companySim * 100)}` 
      };
    }

    return { duplicate: false };
  }

  /**
   * Levenshtein Distance algoritmasıyla iki metin arasındaki benzerlik oranını hesaplar.
   */
  getStringSimilarity(s1, s2) {
    const clean = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
    const c1 = clean(s1);
    const c2 = clean(s2);
    if (c1 === c2) return 1.0;
    if (!c1 || !c2) return 0.0;
    
    const maxLen = Math.max(c1.length, c2.length);
    const dist = this.getLevenshteinDistance(c1, c2);
    return 1 - (dist / maxLen);
  }

  getLevenshteinDistance(s1, s2) {
    const len1 = s1.length;
    const len2 = s2.length;
    const matrix = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) matrix[i][0] = i;
    for (let j = 0; j <= len2; j++) matrix[0][j] = j;

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,      // silme
          matrix[i][j - 1] + 1,      // ekleme
          matrix[i - 1][j - 1] + cost // değiştirme
        );
      }
    }
    return matrix[len1][len2];
  }
}
