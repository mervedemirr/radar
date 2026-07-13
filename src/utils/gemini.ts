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

/**
 * v3.0 — Sohbet asistanı. Gemini'ye context'li prompt gönderir;
 * API yoksa veya hata verirse kural-bazlı lokal yanıta fallback eder.
 */
export async function chatWithAssistant(message: string, context?: string): Promise<string> {
  const prompt = `Sen "Fırsat Kaçırma Radarı"nın öğrenci asistanısın. Samimi, kısa (en fazla 3 cümle) ve net Türkçe cevap ver. Öğrencilere burs, staj, hackathon, bootcamp ve etkinlik fırsatlarında yardımcı olursun; kayıt akışını, CV'nin önemini ve başvuru süreçlerini açıklarsın.${context ? `\nBağlam: ${context}` : ''}\n\nÖğrenci: ${message}\nAsistan:`;
  const text = await callGemini(prompt, 220);
  return text.trim() || localReply(message);
}

function localReply(message: string): string {
  const m = message.toLocaleLowerCase('tr');
  if (/(selam|merhaba|hey|naber|günaydın)/.test(m)) return "Selam! Fırsat Kaçırma Radarı'na hoş geldin 🚀 Burs, staj, hackathon, bootcamp ya da etkinlik hakkında soru sorabilirsin.";
  if (/(nasıl başla|nereden başla|nasıl kayıt|kayıt ol|nasıl üye)/.test(m)) return 'Önce Google hesabınla giriş yap, sonra bir kategori portalına (ör. Hackathonlar) gir. Üye olunca fırsat listesi açılır; bir kartta "Başvur" deyip asıl sayfasına gidersin.';
  if (/cv/.test(m)) return "CV'ni Profil ayarlarından yükleyebilirsin. Güçlü CV, uygunluk yüzdeni artırır ve eksik belge uyarılarını azaltır — radar sana daha doğru fit skoru verir.";
  if (/burs/.test(m)) return 'Burslar portalında GNO, sınıf ve bölümüne göre filtrelenmiş bursları görebilirsin. Her bursun min. GNO ve gerekli belgeleri "Başvur" modalında yazıyor.';
  if (/staj/.test(m)) return 'Stajlar portalında açık staj ilanlarını görebilirsin. "Başvur" ile detayları, gereklilikleri ve hazırlık checklistini incele.';
  if (/hackathon/.test(m)) return 'Hackathonlar portalında 24-48 saatlik yarışmaları görebilirsin. Takımını erken kur, modaldeki kazanımlar ve gereklilikler sekmesine göz at.';
  if (/(bootcamp|sertifika)/.test(m)) return "Bootcamp'ler portalında yoğun eğitim programlarını karşılaştırabilirsin. İş garantili olanları 'Başvur' modalında incele.";
  if (/(etkinlik|network)/.test(m)) return 'Etkinlikler portalında DevFest, talk ve kariyer fuarlarını takip edebilirsin. Network için yüz yüze etkinlikleri öne çıkar.';
  if (/(uygunluk|yüzde|fit|skor)/.test(m)) return 'Uygunluk yüzdesi, profilin (bölüm, GNO, sınıf, beceri, belge) ile fırsatın gerekliliklerinin ne kadar örtüştüğüne göre hesaplanır. CV ve beceri ekledikçe artar.';
  if (/(teşekkür|sağ ol|eyvallah)/.test(m)) return 'Rica ederim! Başka sorunda buradayım. Fırsatların kaçmasın 🎯';
  return 'Bunu tam cevaplayamadım ama şunları deneyebilirsin: bir kategori portalına gir (Hackathonlar, Burslar, Stajlar), bir fırsada "Başvur" de ya da profilini tamamla. Daha net soru sorarsan daha iyi yardımcı olurum.';
}

export interface SuitabilityBreakdownItem {
  category: string;
  pct: number;
  level: string;
  matching: number;
}

/**
 * v4.0 — Uygunluk Agent'ı anlatımı. Profil + kategori uygunluk dökümünü Gemini'ye
 * gönderir; API yoksa/hata verirse kural-bazlı lokal değere fallback eder.
 */
export async function generateSuitabilityNarrative(
  profile: { fullName: string; university: string; department: string; gpa: number; year: number; careerGoal: string; interests: string[]; hasCv: boolean; bio?: string },
  breakdown: SuitabilityBreakdownItem[],
): Promise<string> {
  const prompt = `Sen bir öğrenci uygunluk agent'ısın. Aşağıdaki öğrenci profili ve kategori uygunluk yüzdelerine göre 2-3 cümlelik kişisel, samimi Türkçe bir değerlendirme yaz. En güçlü olduğu 1-2 kategoriyi ve nedenini söyle; CV veya beceri ile geliştirebileceği bir nokta öner.\n\nÖğrenci: ${profile.fullName || 'Öğrenci'}, ${profile.department} ${profile.year}. sınıf, GNO ${profile.gpa}, hedef ${profile.careerGoal}, CV ${profile.hasCv ? 'var' : 'yok'}.${profile.bio ? `\nÖğrencinin kendi anlatımı: "${profile.bio}"` : ''}\nUygunluklar: ${breakdown.map((b) => `${b.category} ${b.pct}% (${b.level})`).join(', ')}.\n\nDeğerlendirme:`;
  const text = await callGemini(prompt, 280);
  return text.trim() || localSuitabilityNarrative(profile, breakdown);
}

function localSuitabilityNarrative(
  profile: { careerGoal: string; hasCv: boolean },
  breakdown: SuitabilityBreakdownItem[],
): string {
  const top = [...breakdown].sort((a, b) => b.pct - a.pct).slice(0, 2);
  const topNames = top.map((t) => `${t.category} (%${t.pct})`).join(' ve ');
  const cvNote = profile.hasCv ? 'CV hazırsa uygunluğun güçleniyor.' : 'CV eklersen uygunluk derecen belirgin artar.';
  return `Profilin en çok ${topNames} kategorilerinde öne çıkıyor. ${cvNote} Becerilerini ${profile.careerGoal} hedefinle hizaladıkça radar sana daha yüksek uygunluk gösterecek.`;
}
