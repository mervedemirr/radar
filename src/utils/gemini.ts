import type { Opportunity, StudentProfile } from '../types';

const API_BASE = '/api/gemini';

export async function generateOpportunitySummary(opportunity: Opportunity): Promise<string> {
  const prompt = `
Aşağıdaki fırsat için öğrenciye yönelik 2 cümlelik Türkçe bir özet yaz.
Samimi, motive edici ve bilgilendirici ol. Teknik jargon kullanma.

Fırsat: ${opportunity.title}
Kurum: ${opportunity.organization ?? opportunity.company}
Açıklama: ${opportunity.description}
Son Başvuru: ${opportunity.deadline}
Gerekli Belgeler: ${opportunity.requiredDocuments.join(', ')}

Sadece özeti yaz, başka bir şey yazma.
  `.trim();

  return callGemini(prompt, 80);
}

export async function generateFitExplanation(
  student: StudentProfile,
  opportunity: Opportunity,
  fitScore: number
): Promise<string> {
  const prompt = `
Öğrenci ${student.name} için bu fırsat neden ${fitScore}% uygunluk skoru aldı?
1–2 cümle, samimi öğrenci diliyle açıkla. "Sana göre" veya "senin için" diye başla.

Fırsat: ${opportunity.title}
Öğrenci bölümü: ${student.department}
Öğrenci GNO: ${student.gpa}
Kariyer hedefi: ${student.careerGoal}

Sadece açıklamayı yaz.
  `.trim();

  return callGemini(prompt, 120);
}

export async function generateSkillGapSuggestion(missingSkill: string): Promise<string> {
  const prompt = `
"${missingSkill}" becerisini öğrenmek isteyen bir üniversite öğrencisine
1 cümleyle en hızlı ve ücretsiz kaynak öner. Platform adını da belirt.
  `.trim();

  return callGemini(prompt, 80);
}

async function callGemini(prompt: string, maxTokens: number): Promise<string> {
  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, maxTokens }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json() as { text?: string };
    return data.text ?? '';
  } catch (error) {
    console.error('Gemini API hatası:', error);
    return '';
  }
}