/**
 * agents/DeadlineCheckStage.js
 * ─────────────────────────────────────────────────────────────────
 * İlanların son başvuru tarihini (deadline) denetleyen boru hattı aşaması.
 * Süresi geçmiş ilanları filtreler.
 */
import { BaseStage } from './BaseStage.js';

export class DeadlineCheckStage extends BaseStage {
  constructor() {
    super('Deadline Check Stage');
  }

  async execute(opportunities, context) {
    const log = context.log || console.log;
    log(`[${this.name}] Tarih denetimi başlatıldı. Giriş: ${opportunities.length} ilan.`);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filteredList = [];

    for (const opp of opportunities) {
      if (!opp.deadline) {
        log(`[${this.name}] UYARI: "${opp.title}" ilanı için son tarih belirtilmemiş. Varsayılan onay verildi.`);
        filteredList.push(opp);
        continue;
      }

      const deadlineDate = new Date(opp.deadline);
      deadlineDate.setHours(0, 0, 0, 0);

      const timeDiff = deadlineDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

      if (daysRemaining < 0) {
        log(`[${this.name}] TARİH AŞIMI ELENDİ: "${opp.title}" son başvuru tarihi (${opp.deadline}) geçmiş.`);
      } else {
        log(`[${this.name}] Tarih onaylandı: "${opp.title}" için ${daysRemaining} gün kaldı.`);
        filteredList.push({
          ...opp,
          daysRemaining,
        });
      }
    }

    log(`[${this.name}] Tarih denetimi tamamlandı. Uygun kalan: ${filteredList.length}/${opportunities.length}`);
    return filteredList;
  }
}
