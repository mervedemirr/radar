/**
 * agents/DeadlineChecker.js
 * ─────────────────────────────────────────────────────────────────
 * Son başvuru tarihlerini (deadline) denetleyen agent.
 * Süresi geçmiş ilanları tespit edip veritabanında 'expired' durumuna getirir,
 * is_active değerini false yapar. Boru hattı içi filtreleme mantığını da destekler.
 */
import { BaseAgent } from './BaseAgent.js';

export class DeadlineChecker extends BaseAgent {
  constructor() {
    super('Deadline Checker Agent');
  }

  async execute(context) {
    const db = context.db;
    const opportunities = context.opportunities || [];

    // 1. Zamanlanmış bağımsız görev veya tetikleme durumunda (veritabanı temizleme)
    if (db && opportunities.length === 0) {
      this.log('Veritabanındaki tüm aktif ilanlar taranıyor...');
      try {
        const todayStr = new Date().toISOString().slice(0, 10);

        // Tüm aktif ilanları indir
        const { data, error } = await db
          .from('opportunities')
          .select('id, title, deadline, is_active')
          .eq('is_active', true);

        if (error) {
          this.log(`HATA: Veritabanından ilanlar yüklenemedi: ${error.message}`);
          return [];
        }

        this.log(`Veritabanından ${data.length} aktif ilan yüklendi. Tarih aşımı kontrol ediliyor...`);
        const expiredOpps = [];

        for (const opp of data) {
          if (!opp.deadline) continue;

          const deadlineStr = opp.deadline.slice(0, 10);
          if (deadlineStr < todayStr) {
            this.log(`SÜRESİ GEÇEN İLAN: "${opp.title}" (Son Tarih: ${opp.deadline})`);

            // Resilient (esnek) güncelleme. status sütunu yoksa hata almadan is_active güncellemesini sürdürür
            const { error: updateErr } = await db
              .from('opportunities')
              .update({ status: 'expired', is_active: false })
              .eq('id', opp.id);

            if (updateErr && updateErr.code === '42703') {
              // 42703: undefined_column hatası. status kolonunu es geçip sadece pasife çek
              await db
                .from('opportunities')
                .update({ is_active: false })
                .eq('id', opp.id);
            }

            expiredOpps.push(opp);
          }
        }

        this.log(`Tarih denetimi tamamlandı. Toplam ${expiredOpps.length} ilan tarihi geçtiği için deaktif (Expired) edildi.`);
        return expiredOpps;
      } catch (err) {
        this.log(`HATA: Bağımsız tarih denetimi sırasında beklenmeyen hata: ${err.message}`);
        return [];
      }
    }

    // 2. Boru hattı (Pipeline) içi legacy filtreleme mantığı
    this.log(`Tarih denetimi başlatıldı. Giriş: ${opportunities.length} ilan.`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filteredList = [];

    for (const opp of opportunities) {
      if (!opp.deadline) {
        this.log(`UYARI: "${opp.title}" ilanı için son tarih belirtilmemiş. Varsayılan onay verildi.`);
        filteredList.push(opp);
        continue;
      }

      const deadlineDate = new Date(opp.deadline);
      deadlineDate.setHours(0, 0, 0, 0);

      const timeDiff = deadlineDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

      if (daysRemaining < 0) {
        this.log(`TARİH AŞIMI ELENDİ: "${opp.title}" son başvuru tarihi (${opp.deadline}) geçmiş.`);
      } else {
        this.log(`Tarih onaylandı: "${opp.title}" için ${daysRemaining} gün kaldı.`);
        filteredList.push({
          ...opp,
          daysRemaining,
        });
      }
    }

    return filteredList;
  }
}
