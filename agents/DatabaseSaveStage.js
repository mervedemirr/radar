/**
 * agents/DatabaseSaveStage.js
 * ─────────────────────────────────────────────────────────────────
 * Temizlenmiş ve doğrulanmış fırsat verilerini veritabanına kaydeden boru hattı aşaması.
 */
import { BaseStage } from './BaseStage.js';

export class DatabaseSaveStage extends BaseStage {
  constructor() {
    super('Database Save Stage');
  }

  async execute(opportunities, context) {
    const log = context.log || console.log;
    const db = context.db;
    const providerName = context.provider?.name || 'Radar Ajanı';

    log(`[${this.name}] Veritabanına yazma işlemi başlatıldı. Toplam kayıt: ${opportunities.length}`);
    if (opportunities.length === 0) return [];

    const committed = [];

    for (const opp of opportunities) {
      const row = {
        id: opp.id || `opp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: opp.title,
        organization: opp.organization || opp.company,
        company: opp.company,
        category: opp.category,
        opportunity_type: opp.opportunityType || null,
        source: opp.source || providerName,
        deadline: opp.deadline,
        is_online: opp.isOnline !== undefined ? Boolean(opp.isOnline) : true,
        location: opp.location || 'Uzaktan / Online',
        description: opp.description || '',
        summary: opp.summary || opp.description || '',
        source_url: opp.sourceUrl || opp.originalUrl || null,
        original_url: opp.originalUrl || null,
        target_departments: opp.targetDepartments || ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
        required_departments: opp.requiredDepartments || ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği'],
        required_years: opp.requiredYears || [1, 2, 3, 4],
        min_gpa: opp.minGPA !== undefined ? Number(opp.minGPA) : 0,
        required_skills: opp.requiredSkills || [],
        required_documents: opp.requiredDocuments || ['cv'],
        language_requirement: opp.languageRequirement || null,
        career_impact_score: opp.careerImpact !== undefined ? Number(opp.careerImpact) : 7,
        is_active: opp.isActive !== false,
        difficulty: opp.difficulty || 'Orta',
        ai_brief: opp.aiBrief || null,
        updated_at: new Date().toISOString(),
      };

      if (db) {
        log(`[${this.name}] Veritabanına yazılıyor: "${row.title}" (${row.company})`);
        const { error } = await db.from('opportunities').upsert(row, { onConflict: 'id' });
        
        if (error) {
          log(`[${this.name}] HATA: "${row.title}" yazılırken hata oluştu: ${error.message}`);
          continue;
        }
        log(`[${this.name}] Başarıyla kaydedildi/güncellendi: ID = ${row.id}`);
        
        // AI Match Engine'i arka planda tetikle
        import('./AIMatchEngine.js').then(({ aiMatchEngine }) => {
          setImmediate(() => {
            aiMatchEngine.matchAllUsersForOpportunity(row.id, db)
              .catch(err => console.error(`[AI Match Engine Background Job] HATA ID=${row.id}:`, err.message));
          });
        }).catch(err => log(`[${this.name}] HATA: AIMatchEngine modülü yüklenemedi: ${err.message}`));
      } else {
        log(`[${this.name}] [SİMÜLASYON] Veritabanına yazıldı: "${row.title}" (${row.company})`);
      }

      committed.push(row);
    }

    log(`[${this.name}] Kaydetme işlemi tamamlandı. Başarılı kayıt: ${committed.length}/${opportunities.length}`);
    return committed;
  }
}
