/**
 * agents/AIValidator.js
 * ─────────────────────────────────────────────────────────────────
 * İlan bilgilerini ve yapay zeka analizlerini doğrulamaktan sorumlu agent.
 * Fırsatın başlığını, açıklamalarını kontrol eder ve eksik bilgileri kurallara göre tamamlar.
 */
import { BaseAgent } from './BaseAgent.js';

export class AIValidator extends BaseAgent {
  constructor() {
    super('AI Validator Agent');
  }

  async execute(context) {
    const opportunities = context.opportunities || [];
    this.log(`${opportunities.length} adet ilan doğrulanıyor...`);

    const validatedList = [];

    for (const opp of opportunities) {
      this.log(`İnceleme başlatıldı: "${opp.title}" (${opp.company})`);
      
      // Zorunlu alan kontrolü
      if (!opp.title || !opp.company) {
        this.log(`UYARI: Başlık veya Şirket eksik, ilan elendi.`);
        continue;
      }

      // Varsayılan alanları koruma ve tamamlama
      const validated = {
        ...opp,
        minGPA: opp.minGPA !== undefined ? Number(opp.minGPA) : 0,
        requiredSkills: Array.isArray(opp.requiredSkills) ? opp.requiredSkills : [],
        requiredDocuments: Array.isArray(opp.requiredDocuments) ? opp.requiredDocuments : ['cv'],
        difficulty: opp.difficulty || 'Orta',
        careerImpact: opp.careerImpact ? Math.min(10, Math.max(1, Number(opp.careerImpact))) : 7,
        isActive: opp.isActive !== undefined ? opp.isActive : true,
      };

      // AI Özet (aiBrief) oluşturma
      validated.aiBrief = `• Yapay zeka tarafından doğrulandı (${this.name})\n` +
                          `• Gerekli Beceriler: ${validated.requiredSkills.join(', ') || 'Belirtilmedi'}\n` +
                          `• İstenen Belgeler: ${validated.requiredDocuments.join(', ') || 'Sadece CV'}\n` +
                          `• Minimum GNO Koşulu: ${validated.minGPA > 0 ? validated.minGPA.toFixed(2) : 'Sınır yok'}`;

      this.log(`İlan onaylandı. Kariyer Etki Skoru: ${validated.careerImpact}/10`);
      validatedList.push(validated);
    }

    return validatedList;
  }
}
