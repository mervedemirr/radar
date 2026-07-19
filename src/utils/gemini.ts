import type { Opportunity, StudentProfile } from '../types';

const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api/gemini`;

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

/** Sohbet geçmişinde tek bir tur (kullanıcı veya asistan). */
export interface ChatTurn {
  role: 'user' | 'bot';
  text: string;
}

/**
 * Asistanın uygulamaya özel bilgi tabanı (grounding). Gemini yanıtlarının
 * "genel LLM" değil, bu ürünün gerçek akışına dayanması için sistem promptu.
 */
const ASSISTANT_SYSTEM = `Sen "Fırsat Kaçırma Radarı"nın öğrenci asistanısın — burs, staj, hackathon, yarışma, sertifika/bootcamp, etkinlik ve akademik fırsatları kaçırmayı önleyen bir karar destek uygulaması.

BİLDİKLERİN (yalnızca bunlara dayan, uydurma):
- Kayıt/erişim: Google hesabıyla giriş yapılır. Üye olunca kategori portalları, "Tüm Fırsatlar" akışı ve Dashboard açılır. Üye olmayan sadece birkaç vitrin fırsatı görür.
- Uygunluk (fit) skoru şu ağırlıklarla hesaplanır: bölüm %25, GNO %20, sınıf %15, dil %15, kariyer hedefi %15, beceri %10. CV ve beceri ekledikçe skor artar.
- Risk skoru: son başvuru tarihinin yakınlığı, eksik belge ve sınırda GNO ile yükselir.
- Öncelik: fit, risk ve kariyer etkisi birlikte değerlendirilir.
- Belgeler: CV, transkript, portfolyo, LinkedIn, GitHub. Profil ayarlarından yüklenir/işaretlenir.
- "Tüm Fırsatlar": sonsuz kaydırmalı akış; arama + kategori filtresi var; her kartta sana özel uyum yüzdesi (Güçlü/İyi/Kısmi/Düşük uyum) görünür.
- Dashboard sekmeleri: Başvurularım, Kaydedilenler, Aktivitelerim, Profil.
- Bir fırsatta "Başvur/Detayları Gör" dediğinde gereklilikler, kazanımlar ve hazırlık checklist'i açılır; asıl başvuru kurumun kendi sayfasında yapılır.
- Dinamik Bağlam (Context): Sana parametre olarak giriş yapan öğrencinin Supabase profili (ad, bölüm, GNO, yüklü belgeler) ve sistemdeki bazı aktif ilanlar verilecektir. Öğrenci kendi profili, eksik belgeleri, uygunluğu veya sistemdeki ilanlar hakkında soru sorduğunda, bu dinamik bilgileri kullanarak kişiselleştirilmiş ve kesin cevaplar ver. Örneğin öğrenci "Hangi hackathonlar var?" dediğinde bağlamdaki hackathonları listele veya "CV'm yüklü mü?" dediğinde durumunu söyle.

TON: Samimi, net ve kısa (2-4 cümle). Somut bir sonraki adım öner. En fazla 1 emoji. Bilmediğin bir şeyi uydurma; gerekiyorsa profilini tamamlamaya veya ilgili portala yönlendir.`;

/**
 * v3.0 — Sohbet asistanı. Konuşma geçmişini + uygulama bilgi tabanını Gemini'ye
 * gönderir (çok turlu gerçek sohbet). API yoksa/hata verirse kural-bazlı lokal
 * yanıta fallback eder.
 */
export async function chatWithAssistant(
  message: string,
  history: ChatTurn[] = [],
  context?: string,
): Promise<string> {
  // Son 6 turu bağlam olarak taşı (token'ı şişirmeden konuşma sürekliliği).
  const convo = history
    .slice(-6)
    .map((t) => `${t.role === 'user' ? 'Öğrenci' : 'Asistan'}: ${t.text}`)
    .join('\n');
  const prompt = `${ASSISTANT_SYSTEM}${context ? `\n\nBağlam: ${context}` : ''}\n\n${convo ? convo + '\n' : ''}Öğrenci: ${message}\nAsistan:`;
  const text = await callGemini(prompt, 340);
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
  if (/(uygunluk|yüzde|fit|skor)/.test(m)) return 'Uygunluk yüzden şu ağırlıklarla hesaplanır: bölüm %25, GNO %20, sınıf %15, dil %15, kariyer hedefi %15, beceri %10. CV ve beceri ekledikçe artar; her kartta "Güçlü/İyi/Kısmi/Düşük uyum" olarak görünür.';
  if (/(risk|son tarih|deadline|kaçır)/.test(m)) return 'Risk skoru; son başvuru tarihi yaklaştıkça, belgen eksikse veya GNO sınırdaysa yükselir. "Tüm Fırsatlar" ve Dashboard\'daki "Yaklaşan Son Tarihler" bölümünden takip edebilirsin.';
  if (/(yarışma|datathon)/.test(m)) return 'Yarışmalar portalında datathon, case ve proje yarışmalarını görebilirsin. Detay modalindeki gereklilikler ve ödül/kazanım kısmına göz at.';
  if (/(akademik|araştırma|yüksek lisans|erasmus)/.test(m)) return 'Akademik fırsatlar portalında araştırma, değişim ve akademik programları bulursun. Genelde transkript ve dil belgesi ister — Profil ayarlarından bunları işaretle.';
  if (/(dashboard|panel|başvurularım|kaydedilen|aktivite)/.test(m)) return 'Dashboard\'da Başvurularım, Kaydedilenler, Aktivitelerim ve Profil sekmeleri var. Kaydettiğin ve başvurduğun fırsatların durumunu buradan yönetirsin.';
  if (/(profil|belge|transkript|portfol|linkedin|github)/.test(m)) return 'Profilini (bölüm, GNO, sınıf, beceri) ve belgelerini (CV, transkript, portfolyo, LinkedIn, GitHub) Profil ayarlarından güncelle. Ne kadar doluysa uygunluk yüzden o kadar isabetli olur.';
  if (/(tüm fırsat|hepsi|akış|liste)/.test(m)) return '"Tüm Fırsatlar" sonsuz kaydırmalı bir akış; üstteki arama ve kategori filtresiyle daralt, her kartta sana özel uyum yüzdeni gör. Üye olunca akışın tamamı açılır.';
  if (/(teşekkür|sağ ol|eyvallah)/.test(m)) return 'Rica ederim! Başka sorunda buradayım. Fırsatların kaçmasın 🎯';
  return 'Bunu tam cevaplayamadım ama şunları deneyebilirsin: "Tüm Fırsatlar" akışına gir, bir kategori portalına (Hackathonlar, Burslar, Stajlar) göz at ya da profilini tamamla. Daha net soru sorarsan daha iyi yardımcı olurum.';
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
