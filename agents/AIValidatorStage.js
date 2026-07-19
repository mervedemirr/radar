/**
 * agents/AIValidatorStage.js
 * ─────────────────────────────────────────────────────────────────
 * Fırsat verilerini yapay zeka (Gemini) kullanarak doğrulayan boru hattı aşaması.
 * Kriterler: gerçek ilan mı, spam mi, kategori uyumu, tarih geçerliliği, açıklama ve link yeterliliği.
 * Sonuçta güven skoru üretilir, %90 altı admin onayına yönlendirilir (isActive = false).
 */
import { BaseStage } from './BaseStage.js';
import { GoogleGenAI } from '@google/genai';

export class AIValidatorStage extends BaseStage {
  constructor() {
    super('AI Validator Stage');
  }

  async execute(opportunities, context) {
    const log = context.log || console.log;
    log(`[${this.name}] AI doğrulaması başlatıldı. İşlenecek ilan sayısı: ${opportunities.length}`);

    const apiKey = process.env.GEMINI_API_KEY;
    let ai = null;

    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
      try {
        ai = new GoogleGenAI({ apiKey });
      } catch (err) {
        log(`[${this.name}] HATA: Gemini API istemcisi başlatılamadı: ${err.message}`);
      }
    } else {
      log(`[${this.name}] Bilgi: GEMINI_API_KEY tanımlı değil veya varsayılan değerde. Kural tabanlı değerlendirme yapılacak.`);
    }

    const processedList = [];

    for (const opp of opportunities) {
      log(`[${this.name}] Analiz ediliyor: "${opp.title}" (${opp.company})`);

      // Link format kontrolü
      let linkWorks = false;
      const urlToTest = opp.originalUrl || opp.sourceUrl;
      if (urlToTest) {
        try {
          new URL(urlToTest);
          linkWorks = true;
        } catch (e) {
          linkWorks = false;
        }
      }

      let aiResult = null;

      if (ai) {
        try {
          const prompt = `Aşağıdaki eğitim/etkinlik/staj/burs ilanını analiz et ve belirtilen kriterlere göre değerlendir:
Başlık: ${opp.title}
Şirket/Kurum: ${opp.company}
Kategori (Seçilen): ${opp.category}
Açıklama: ${opp.description}
Son Başvuru Tarihi: ${opp.deadline}
Kaynak URL: ${urlToTest}

Değerlendirme kriterleri:
1. Gerçek ilan mı? (isReal: true if it is a real opportunity or false if fake/placeholder)
2. Spam mi? (isSpam: true if it contains ads, unrelated links, casino promos, clickbaits)
3. Kategori doğru mu? (isCategoryCorrect: true if it fits 'staj', 'burs', 'etkinlik' or 'hackathon')
4. Son başvuru tarihi geçmiş mi? (isDeadlinePassed: compare deadline ${opp.deadline} with today's date ${new Date().toISOString().split('T')[0]})
5. Açıklama yeterli mi? (isDescriptionSufficient: true if there is enough detail about rules, conditions or applications)
6. Link geçerli/çalışıyor görünüyor mu? (isLinkWorking: true if URL structure ${urlToTest} is valid and seems relevant)

Lütfen değerlendirme sonucunu sadece aşağıdaki JSON formatında döndür. Başka hiçbir açıklama veya markdown bloğu yazma:
{
  "isReal": boolean,
  "isSpam": boolean,
  "isCategoryCorrect": boolean,
  "isDeadlinePassed": boolean,
  "isDescriptionSufficient": boolean,
  "isLinkWorking": boolean,
  "confidenceScore": number (0-100 arası),
  "reasoning": "kısa açıklama (Türkçe)"
}`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
            config: {
              responseMimeType: "application/json"
            }
          });

          aiResult = JSON.parse(response.text.trim());
          log(`[${this.name}] Gemini doğrulaması tamamlandı. Güven Skoru: %${aiResult.confidenceScore}`);
        } catch (err) {
          log(`[${this.name}] UYARI: Gemini API çağrısı başarısız oldu: ${err.message}. Kural tabanlı değerlendirmeye geçiliyor.`);
          aiResult = null;
        }
      }

      // Kural tabanlı yedek değerlendirme motoru (Gemini çalışmadığında)
      if (!aiResult) {
        aiResult = this.evaluateRules(opp, linkWorks);
        log(`[${this.name}] Kural tabanlı değerlendirme uygulandı. Güven Skoru: %${aiResult.confidenceScore}`);
      }

      // Güven skoru kontrolü: %90 altı admin onayına gider (is_active = false)
      const confidence = aiResult.confidenceScore;
      const isApproved = confidence >= 90;
      opp.isActive = isApproved;

      // Yapay zeka değerlendirme detaylarını aiBrief olarak formatlayalım (UI kartlarında gösterilir)
      opp.aiBrief = `• Güven Skoru: %${confidence} (${isApproved ? 'Otomatik Yayınlandı' : 'Admin Onayı Bekliyor'})\n` +
                    `• Gerçek İlan: ${aiResult.isReal ? 'Evet' : 'Şüpheli'}\n` +
                    `• Spam Durumu: ${aiResult.isSpam ? 'Şüpheli/Spam' : 'Temiz'}\n` +
                    `• Kategori Doğruluğu: ${aiResult.isCategoryCorrect ? 'Uyumlu' : 'Uyumsuz'}\n` +
                    `• Son Tarih: ${aiResult.isDeadlinePassed ? 'Süresi Geçmiş' : 'Geçerli'}\n` +
                    `• Açıklama Yeterliliği: ${aiResult.isDescriptionSufficient ? 'Yeterli' : 'Yetersiz'}\n` +
                    `• Link Durumu: ${aiResult.isLinkWorking ? 'Geçerli Format' : 'Geçersiz Format'}\n` +
                    `• Değerlendirme Gerekçesi: ${aiResult.reasoning || 'Kural tabanlı değerlendirme yapıldı.'}`;

      processedList.push(opp);
    }

    log(`[${this.name}] AI doğrulaması tamamlandı. Toplam: ${processedList.length}, Otomatik Yayın: ${processedList.filter(o => o.isActive).length}, Admin Onayı Bekleyen: ${processedList.filter(o => !o.isActive).length}`);
    return processedList;
  }

  /**
   * Gemini bağlantısı kurulamadığında veya API anahtarı olmadığında çalışan kural motoru.
   */
  evaluateRules(opp, linkWorks) {
    let score = 100;
    const isReal = opp.title && opp.title.length > 3 && opp.company && opp.company.length > 1;
    
    // Spam anahtar kelimeleri
    const spamWords = ['promo', 'casino', 'bahis', 'tıkla kazan', 'bonus', 'yatırımsız'];
    const lowerDesc = (opp.description || '').toLowerCase();
    const isSpam = spamWords.some(word => lowerDesc.includes(word));
    
    const isDescriptionSufficient = opp.description && opp.description.length > 50;

    let isDeadlinePassed = false;
    if (opp.deadline) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const deadlineDate = new Date(opp.deadline);
      deadlineDate.setHours(0, 0, 0, 0);
      isDeadlinePassed = deadlineDate.getTime() < today.getTime();
    }

    if (!isReal) score -= 40;
    if (isSpam) score -= 30;
    if (!isDescriptionSufficient) score -= 15;
    if (isDeadlinePassed) score -= 20;
    if (!linkWorks) score -= 10;

    return {
      isReal: !!isReal,
      isSpam: !!isSpam,
      isCategoryCorrect: true,
      isDeadlinePassed,
      isDescriptionSufficient: !!isDescriptionSufficient,
      isLinkWorking: linkWorks,
      confidenceScore: Math.max(0, score),
      reasoning: 'API anahtarı eksik veya geçersiz olduğu için kural tabanlı değerlendirme uygulandı.'
    };
  }
}
