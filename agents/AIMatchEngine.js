/**
 * agents/AIMatchEngine.js
 * ─────────────────────────────────────────────────────────────────
 * AI Eşleştirme Motoru (AI Match Engine) Sınıfı.
 * Yeni eklenen staj, burs veya etkinlik ilanlarını sistemdeki öğrencilerin profilleri
 * (CV, beceri, bölüm, üniversite, sınıf ve ilgi alanları) ile analiz edip
 * eşleşme skorunu (Match Score %0-100) ve gerekçesini hesaplayarak kaydeder.
 */
import { GoogleGenAI } from '@google/genai';

export class AIMatchEngine {
  constructor() {
    this.name = 'AI Match Engine';
    this.modelName = 'gemini-3.5-flash';
    this._aiClient = null;
  }

  /**
   * Gemini API istemcisini tembel (lazy) olarak yükler ve yapılandırır.
   */
  get ai() {
    if (this._aiClient) return this._aiClient;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      console.warn(`[${this.name}] UYARI: GEMINI_API_KEY tanımlı değil veya varsayılan değerde.`);
      return null;
    }

    try {
      this._aiClient = new GoogleGenAI({ apiKey });
      return this._aiClient;
    } catch (err) {
      console.error(`[${this.name}] HATA: Gemini API başlatılamadı:`, err.message);
      return null;
    }
  }

  /**
   * Belirtilen ilan ID'si için sistemdeki tüm öğrencileri tarayıp eşleştirir.
   */
  async matchAllUsersForOpportunity(oppId, db) {
    if (!db) {
      console.log(`[${this.name}] Bilgi: Veritabanı bağlantısı yok, simülasyon olarak çalışıyor.`);
      return;
    }

    console.log(`[${this.name}] Eşleştirme başlatıldı. İlan ID: ${oppId}`);

    try {
      // 1. İlan bilgilerini çek
      const { data: opp, error: oppErr } = await db
        .from('opportunities')
        .select('*')
        .eq('id', oppId)
        .single();

      if (oppErr || !opp) {
        console.error(`[${this.name}] HATA: Eşleştirilecek ilan bulunamadı veya çekilemedi:`, oppErr?.message);
        return;
      }

      // 2. Tüm öğrenci profillerini çek
      const { data: profiles, error: profErr } = await db
        .from('profiles')
        .select('*');

      if (profErr || !profiles) {
        console.error(`[${this.name}] HATA: Öğrenci profilleri yüklenemedi:`, profErr?.message);
        return;
      }

      console.log(`[${this.name}] "${opp.title}" (${opp.company}) için ${profiles.length} öğrenci eşleştiriliyor...`);

      const ai = this.ai;

      for (const profile of profiles) {
        let matchResult = null;

        if (ai) {
          try {
            const prompt = `Aşağıdaki eğitim/etkinlik/staj/burs fırsatı ile öğrenci profilini karşılaştır ve %0 ile %100 arasında bir eşleşme skoru (Match Score) ile kısa bir Türkçe gerekçe üret.

Öğrenci Profili:
- Adı: ${profile.name}
- Üniversite: ${profile.university}
- Bölüm: ${profile.department}
- Sınıf (Deneyim): ${profile.grade ?? 'Belirtilmemiş'}
- GNO (GPA): ${profile.gpa ?? 'Belirtilmemiş'}
- Kariyer Hedefi: ${profile.career_goal ?? 'Belirtilmemiş'}
- Beceriler (Skills): ${profile.skills?.join(', ') ?? 'Belirtilmemiş'}
- İlgi Alanları (Tercihler): ${profile.preferred_types?.join(', ') ?? 'Belirtilmemiş'}
- CV Yüklü mü: ${profile.has_cv ? 'Evet' : 'Hayır'} (CV Dosyası: ${profile.cv_filename ?? 'Yok'})

Fırsat Bilgileri:
- Başlık: ${opp.title}
- Şirket/Kurum: ${opp.company}
- Kategori: ${opp.category}
- Konum: ${opp.location}
- Açıklama: ${opp.description}
- Hedef Bölümler: ${opp.target_departments?.join(', ') ?? 'Belirtilmemiş'}
- İstenen Beceriler: ${opp.required_skills?.join(', ') ?? 'Belirtilmemiş'}

Değerlendirme Kriterleri:
1. Bölüm ve üniversite uyumu (Target departments matches student's department)
2. Deneyim/sınıf seviyesi uyumu (Opportunity year/grade requirement)
3. Beceri (Skills) uyumu
4. Kariyer hedefi ve ilgi alanları uyumu
5. CV yeterliliği

Lütfen sonucu sadece aşağıdaki JSON formatında döndür. Başka hiçbir açıklama veya markdown bloğu yazma:
{
  "score": number (0-100 arası),
  "explanation": "kısa açıklama (Türkçe)"
}`;

            const response = await ai.models.generateContent({
              model: this.modelName,
              contents: prompt,
              config: {
                responseMimeType: "application/json"
              }
            });

            matchResult = JSON.parse(response.text.trim());
          } catch (err) {
            console.warn(`[${this.name}] UYARI: Öğrenci "${profile.name}" için Gemini API eşleşmesi başarısız oldu: ${err.message}. Kural motoruna geçiliyor.`);
            matchResult = null;
          }
        }

        // Gemini kapalıysa veya hata verdiyse kural bazlı hesapla
        if (!matchResult) {
          matchResult = this.evaluateMatchRules(profile, opp);
        }

        // Veritabanına kaydet/güncelle (Upsert match_scores)
        const row = {
          clerk_user_id: profile.clerk_user_id || profile.user_id || profile.id,
          opportunity_id: opp.id,
          score: matchResult.score,
          explanation: matchResult.explanation,
          updated_at: new Date().toISOString()
        };

        const { error: upsertErr } = await db
          .from('match_scores')
          .upsert(row, { onConflict: 'clerk_user_id, opportunity_id' });

        if (upsertErr) {
          if (upsertErr.code === '42P01') {
            console.warn(`[${this.name}] UYARI: 'match_scores' tablosu bulunamadı. Eşleşme skorları kaydedilemedi. (Sınıf ve DB tabloları güncelleniyor).`);
          } else {
            console.error(`[${this.name}] HATA: "${profile.name}" için skor yazılırken hata:`, upsertErr.message);
          }
        } else {
          console.log(`[${this.name}] BAŞARILI: Öğrenci "${profile.name}" için Match Score %${matchResult.score} kaydedildi.`);
        }

        // Eşleşme skoru %80 üzerindeyse bildirim oluştur
        if (matchResult.score >= 80) {
          try {
            const { notificationEngine } = await import('./NotificationEngine.js');
            await notificationEngine.sendNotification(db, {
              clerkUserId: row.clerk_user_id,
              title: 'Yeni Fırsat Eşleşmesi! 🎯',
              message: `Harika bir staj/burs/etkinlik fırsatı! "${opp.title}" (${opp.company}) ilanı ile %${matchResult.score} oranında eşleştin.`,
              channels: ['in-app']
            });
          } catch (notifErr) {
            console.error(`[${this.name}] UYARI: Bildirim gönderilirken hata oluştu:`, notifErr.message);
          }
        }
      }
    } catch (err) {
      console.error(`[${this.name}] Eşleştirme sırasında beklenmeyen sistem hatası:`, err.message);
    }
  }

  /**
   * Kural tabanlı yedek eşleştirme motoru.
   */
  evaluateMatchRules(profile, opp) {
    let score = 0;
    const reasons = [];

    // 1. Bölüm uyumu (%25)
    const targetDepts = opp.target_departments || [];
    if (targetDepts.some(d => d.toLowerCase() === (profile.department || '').toLowerCase())) {
      score += 25;
      reasons.push('Bölümünüz hedef kitleyle tam eşleşiyor (%25).');
    } else {
      reasons.push('Bölümünüz hedef kitle dışı kalıyor (%0).');
    }

    // 2. Beceri (Skills) uyumu (%20)
    const requiredSkills = opp.required_skills || [];
    if (requiredSkills.length > 0) {
      const studentSkills = profile.skills || [];
      const matched = requiredSkills.filter(s => studentSkills.some(ss => ss.toLowerCase() === s.toLowerCase()));
      const pct = matched.length / requiredSkills.length;
      const points = Math.round(pct * 20);
      score += points;
      reasons.push(`İstenen ${requiredSkills.length} beceriden ${matched.length} tanesine sahipsiniz (+%${points}).`);
    } else {
      score += 20;
      reasons.push('Herhangi bir özel teknik beceri aranmıyor (+%20).');
    }

    // 3. Deneyim / Sınıf Seviyesi (%15)
    const requiredYears = opp.required_years || [];
    if (requiredYears.length > 0) {
      if (requiredYears.includes(Number(profile.grade))) {
        score += 15;
        reasons.push('Sınıf dereceniz ilan şartlarına uygun (+%15).');
      } else {
        reasons.push('Sınıf dereceniz ilan şartlarının dışında (%0).');
      }
    } else {
      score += 15;
      reasons.push('Seviye kısıtı bulunmuyor (+%15).');
    }

    // 4. İlgi Alanları (Kategori) uyumu (%15)
    const preferredTypes = profile.preferred_types || [];
    if (preferredTypes.some(t => t.toLowerCase() === (opp.category || '').toLowerCase())) {
      score += 15;
      reasons.push('İlan kategorisi kariyer hedeflerinize uyuyor (+%15).');
    } else {
      reasons.push('Kategori ilgi alanlarınız dışı kalıyor (%0).');
    }

    // 5. Üniversite ve Genel Profil Doluluğu (%15)
    if (profile.university) {
      score += 15;
      reasons.push('Üniversite ve eğitim bilgileriniz eksiksiz (+%15).');
    }

    // 6. CV Varlığı (%10)
    if (profile.has_cv || profile.cv_filename) {
      score += 10;
      reasons.push('Profilinizde yüklü CV bulunuyor (+%10).');
    } else {
      reasons.push('CV eksik (%0).');
    }

    return {
      score: Math.min(100, Math.max(0, score)),
      explanation: reasons.join(' ')
    };
  }

  /**
   * Bir kullanıcı profili ile belirli bir fırsat arasındaki AI eşleşme skorunu detaylı analiz eder.
   * @param {object} profile - Öğrenci profili
   * @param {object} opportunity - Fırsat detayları
   * @returns {Promise<object>} { score, reasons: string[], missingProfileFields: string[] }
   */
  async calculateUserOpportunityMatch(profile, opportunity) {
    if (!profile || !opportunity) {
      return { score: 0, reasons: ['Eksik parametre girdisi.'], missingProfileFields: [] };
    }

    const client = this.ai;
    if (client) {
      const prompt = `Aşağıdaki staj/burs/etkinlik fırsatı ile öğrenci profilini karşılaştır ve %0 ile %100 arasında bir eşleşme skoru (Match Score), skorun detaylı nedenlerini listeleyen maddeler (reasons) ve profilin güçlendirilmesi için eksik olan bilgileri (missingProfileFields) içeren bir JSON nesnesi döndür.
      
      JSON Formatı:
      {
        "score": number (0-100 arası),
        "reasons": ["madde 1", "madde 2", "madde 3"],
        "missingProfileFields": ["eksik bilgi 1", "eksik bilgi 2"]
      }

      Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.

      Öğrenci Profili:
      - Adı: ${profile.name}
      - Üniversite: ${profile.university || 'Belirtilmemiş'}
      - Bölüm: ${profile.department || 'Belirtilmemiş'}
      - Sınıf: ${profile.grade || 'Belirtilmemiş'}
      - GNO: ${profile.gpa || 'Belirtilmemiş'}
      - Beceriler: ${profile.skills?.join(', ') || 'Belirtilmemiş'}
      - İlgi Alanları: ${profile.preferred_types?.join(', ') || 'Belirtilmemiş'}
      - CV Yüklü mü: ${profile.has_cv || profile.cv_filename ? 'Evet' : 'Hayır'}
      - Kariyer Hedefi: ${profile.career_goal || 'Belirtilmemiş'}

      Fırsat Bilgileri:
      - Başlık: ${opportunity.title}
      - Şirket/Kurum: ${opportunity.company}
      - Kategori: ${opportunity.category}
      - Açıklama: ${opportunity.description}
      - Hedef Bölümler: ${opportunity.target_departments?.join(', ') || opportunity.requiredDepartments?.join(', ') || 'Belirtilmemiş'}
      - İstenen Beceriler: ${opportunity.required_skills?.join(', ') || opportunity.requiredSkills?.join(', ') || 'Belirtilmemiş'}`;

      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        const parsed = JSON.parse(response.text.trim());
        return {
          score: typeof parsed.score === 'number' ? parsed.score : 0,
          reasons: Array.isArray(parsed.reasons) ? parsed.reasons : [],
          missingProfileFields: Array.isArray(parsed.missingProfileFields) ? parsed.missingProfileFields : []
        };
      } catch (err) {
        console.error(`[${this.name}] calculateUserOpportunityMatch hatası:`, err.message);
      }
    }

    // Fallback logic
    const fallbackRules = this.evaluateMatchRules(profile, opportunity);
    const missing = [];
    if (!profile.skills || profile.skills.length === 0) missing.push('Teknolojik Beceriler');
    if (!profile.has_cv && !profile.cv_filename) missing.push('Özgeçmiş (CV)');
    if (!profile.gpa) missing.push('GNO (GPA) Ortalaması');
    if (!profile.career_goal) missing.push('Kariyer Hedefi');
    if (!profile.university) missing.push('Üniversite Bilgisi');
    if (!profile.department) missing.push('Bölüm Bilgisi');

    return {
      score: fallbackRules.score,
      reasons: fallbackRules.explanation.split('.').map(s => s.trim()).filter(Boolean),
      missingProfileFields: missing
    };
  }

  /**
   * Kullanıcının profiline göre eldeki fırsatlar listesinden en uygun olanları önerir.
   * @param {object} profile - Öğrenci profili
   * @param {object[]} opportunities - Fırsatların listesi
   * @returns {Promise<object[]>} Önerilen fırsat nesneleri ve öneri gerekçeleri
   */
  async recommendOpportunitiesForUser(profile, opportunities) {
    if (!profile || !Array.isArray(opportunities) || opportunities.length === 0) {
      return [];
    }

    const client = this.ai;
    if (client) {
      const simplifiedOpps = opportunities.map(opp => ({
        id: opp.id,
        title: opp.title,
        company: opp.company,
        category: opp.category,
        description: opp.description?.substring(0, 200),
        requiredSkills: opp.required_skills || opp.requiredSkills || []
      }));

      const prompt = `Aşağıdaki öğrenci profilinin özelliklerine (bölüm, beceriler, ilgi alanları) göre, sunulan fırsat listesinden en uygun olan 3 adede kadar fırsatı öner. 
      Önerileri ve her bir önerinin nedenini açıklayan bir JSON dizisi döndür.
      
      JSON Formatı:
      [
        {
          "opportunityId": "fırsat_id",
          "reason": "Bu staj fırsatı, React beceriniz ve Web geliştirme ilgi alanınız ile tam uyum sağlıyor."
        }
      ]

      Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.

      Öğrenci Profili:
      - Üniversite: ${profile.university || 'Belirtilmemiş'}
      - Bölüm: ${profile.department || 'Belirtilmemiş'}
      - Beceriler: ${profile.skills?.join(', ') || 'Belirtilmemiş'}
      - İlgi Alanları: ${profile.preferred_types?.join(', ') || 'Belirtilmemiş'}
      - Kariyer Hedefi: ${profile.career_goal || 'Belirtilmemiş'}

      Fırsat Listesi:
      ${JSON.stringify(simplifiedOpps, null, 2)}`;

      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        const parsed = JSON.parse(response.text.trim());
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        console.error(`[${this.name}] recommendOpportunitiesForUser hatası:`, err.message);
      }
    }

    // Fallback logic
    const scored = opportunities.map(opp => {
      const match = this.evaluateMatchRules(profile, opp);
      return {
        opportunityId: opp.id,
        score: match.score,
        reason: `Kural motoru uyumluluk analizi: ${match.explanation.substring(0, 150)}...`
      };
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map(o => ({
      opportunityId: o.opportunityId,
      reason: o.reason
    }));
  }

  /**
   * Belirli bir fırsat için uygun olabilecek ideal öğrenci profili kriterlerini tahmin eder
   * ya da eğer öğrenci listesi verildiyse en uygun olan öğrencileri seçer.
   * @param {object} opportunity - Fırsat detayları
   * @param {object[]} [profiles] - İsteğe bağlı öğrenci profilleri listesi
   * @returns {Promise<object>} Uygun profiller / kriterler ve gerekçeleri
   */
  async predictSuitableProfilesForOpportunity(opportunity, profiles = []) {
    if (!opportunity) {
      return { suitableProfiles: [] };
    }

    const client = this.ai;
    const hasProfiles = Array.isArray(profiles) && profiles.length > 0;

    if (client) {
      let prompt = '';
      if (hasProfiles) {
        const simplifiedProfiles = profiles.map(p => ({
          id: p.id || p.clerk_user_id || p.user_id,
          name: p.name,
          department: p.department,
          skills: p.skills || [],
          gpa: p.gpa
        }));

        prompt = `Aşağıdaki fırsat ilanı için sunulan öğrenci listesinden en uygun olan 3 adet öğrenci profilini seç.
        Sonucu aşağıdaki JSON formatında döndür. Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.
        
        JSON Formatı:
        {
          "suitableProfiles": [
            {
              "profileId": "öğrenci_id",
              "name": "Öğrenci Adı",
              "suitabilityReason": "Neden uygun olduğuna dair Türkçe açıklama."
            }
          ]
        }

        Fırsat İlanı:
        - Başlık: ${opportunity.title}
        - Şirket: ${opportunity.company}
        - Hedef Bölümler: ${opportunity.target_departments?.join(', ') || opportunity.requiredDepartments?.join(', ') || 'Belirtilmemiş'}
        - Gerekli Beceriler: ${opportunity.required_skills?.join(', ') || opportunity.requiredSkills?.join(', ') || 'Belirtilmemiş'}
        - Açıklama: ${opportunity.description}

        Öğrenci Listesi:
        ${JSON.stringify(simplifiedProfiles, null, 2)}`;
      } else {
        prompt = `Aşağıdaki fırsat ilanı detaylarına göre bu fırsat için en uygun olabilecek ideal öğrenci profili kriterlerini/arketiplerini (bölüm, aranacak beceriler, sınıf seviyesi vb.) tahmin et.
        En az 3 ideal profil kriter/arketip tanımı yap.
        Sonucu aşağıdaki JSON formatında döndür. Markdown kod bloğu (\`\`\`json) veya başka hiçbir açıklama yazma.

        JSON Formatı:
        {
          "suitableProfiles": [
            {
              "name": "Kriter/Arketip İsmi (Örn: Web Geliştirmeye Meraklı 3. Sınıf Yazılım Öğrencileri)",
              "suitabilityReason": "Neden bu profilin ideal olduğuna dair Türkçe açıklama."
            }
          ]
        }

        Fırsat İlanı:
        - Başlık: ${opportunity.title}
        - Şirket: ${opportunity.company}
        - Kategori: ${opportunity.category}
        - Hedef Bölümler: ${opportunity.target_departments?.join(', ') || opportunity.requiredDepartments?.join(', ') || 'Belirtilmemiş'}
        - Gerekli Beceriler: ${opportunity.required_skills?.join(', ') || opportunity.requiredSkills?.join(', ') || 'Belirtilmemiş'}
        - Açıklama: ${opportunity.description}`;
      }

      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        const parsed = JSON.parse(response.text.trim());
        return parsed;
      } catch (err) {
        console.error(`[${this.name}] predictSuitableProfilesForOpportunity hatası:`, err.message);
      }
    }

    // Fallback logic
    if (hasProfiles) {
      const scored = profiles.map(p => {
        const match = this.evaluateMatchRules(p, opportunity);
        return {
          profileId: p.id || p.clerk_user_id || p.user_id,
          name: p.name || 'İsimsiz Öğrenci',
          score: match.score,
          suitabilityReason: `Kural motoru skoru: %${match.score}. Gerekçe: ${match.explanation.substring(0, 150)}...`
        };
      });

      return {
        suitableProfiles: scored.sort((a, b) => b.score - a.score).slice(0, 3).map(o => ({
          profileId: o.profileId,
          name: o.name,
          suitabilityReason: o.suitabilityReason
        }))
      };
    } else {
      const targetDepts = opportunity.target_departments || opportunity.requiredDepartments || ['İlgili Bölümler'];
      const targetSkills = opportunity.required_skills || opportunity.requiredSkills || ['Gerekli Yetenekler'];
      return {
        suitableProfiles: [
          {
            name: `${targetDepts.join('/')} Bölümü Öğrencileri`,
            suitabilityReason: `İlanın hedeflediği bölümlerle tam uyumlu akademik altyapıya sahip olmaları.`
          },
          {
            name: `${targetSkills.slice(0, 2).join(', ')} Becerilerine Sahip Adaylar`,
            suitabilityReason: `İlanda talep edilen temel teknik gereksinimleri karşılayan pratik becerileri barındırmaları.`
          },
          {
            name: `Aktif Kariyer Planı Olan Öğrenciler`,
            suitabilityReason: `${opportunity.category || 'Fırsat'} şartlarına ilgi duyup başvuru yapabilecek motivasyonda olmaları.`
          }
        ]
      };
    }
  }
}

export const aiMatchEngine = new AIMatchEngine();
