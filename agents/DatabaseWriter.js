/**
 * agents/DatabaseWriter.js
 * ─────────────────────────────────────────────────────────────────
 * Temizlenmiş, doğrulanmış ve tekilleştirilmiş fırsat verilerini veritabanına yazar.
 * Supabase client nesnesini kullanarak veritabanına upsert işlemi yapar.
 */
import { BaseAgent } from './BaseAgent.js';

export class DatabaseWriter extends BaseAgent {
  constructor() {
    super('Database Writer Agent');
  }

  async execute(context) {
    const opportunities = context.opportunities || [];
    const db = context.db;

    this.log(`Veritabanına yazma işlemi başlatıldı. Toplam kayıt: ${opportunities.length}`);

    const committed = [];

    for (const opp of opportunities) {
      // Supabase SQL şemasına göre nesneyi haritalayalım
      const row = {
        id: opp.id || `opp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: opp.title,
        organization: opp.organization || opp.company,
        company: opp.company,
        category: opp.category,
        source: opp.source || 'Radar Ajanı',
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
        this.log(`Veritabanına yükleniyor: "${row.title}" (${row.company})`);
        const { error } = await db.from('opportunities').upsert(row, { onConflict: 'id' });
        
        if (error) {
          this.log(`HATA: "${row.title}" yüklenirken hata oluştu: ${error.message}`);
          continue;
        }
        
        this.log(`Başarıyla veritabanına yazıldı/güncellendi: ID = ${row.id}`);
        // AI Match Engine'i arka planda tetikle
        import('./AIMatchEngine.js').then(({ aiMatchEngine }) => {
          setImmediate(() => {
            aiMatchEngine.matchAllUsersForOpportunity(row.id, db)
              .catch(err => console.error(`[AI Match Engine Background Job] HATA ID=${row.id}:`, err.message));
          });
        }).catch(err => this.log(`HATA: AIMatchEngine modülü yüklenemedi: ${err.message}`));
      } else {
        this.log(`[SİMÜLASYON] Kayıt veritabanına yazıldı: "${row.title}" (${row.company})`);
      }

      committed.push(row);
    }

    this.log(`Yazma işlemi tamamlandı. Başarılı kayıt: ${committed.length}/${opportunities.length}`);
    return committed;
  }
}
