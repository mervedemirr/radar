/**
 * agents/EventbriteProvider.js
 * ─────────────────────────────────────────────────────────────────
 * Eventbrite API veri sağlayıcısı.
 * BaseProvider sınıfını genişletir ve Eventbrite'a özel fetch/normalize mantığını kurar.
 */
import { BaseProvider } from './BaseProvider.js';

export class EventbriteProvider extends BaseProvider {
  constructor() {
    super('eventbrite-api', 'Eventbrite');
  }

  /**
   * Eventbrite API'den verileri çeker.
   */
  async fetch() {
    this.log('Kullanıcı organizasyon bilgileri çekiliyor...');
    const orgData = await this.fetchWithRetryAndTimeout('https://www.eventbriteapi.com/v3/users/me/organizations/', {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Accept': 'application/json'
      }
    });

    const organizations = orgData.organizations || [];
    if (organizations.length === 0) {
      this.log('Kullanıcıya ait aktif organizasyon bulunamadı. Owned events taranıyor...');
      const ownedData = await this.fetchWithRetryAndTimeout('https://www.eventbriteapi.com/v3/users/me/events/', {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Accept': 'application/json'
        }
      });
      return {
        events: ownedData.events || [],
        organizationName: 'Eventbrite Ajanı'
      };
    }

    const orgId = organizations[0].id;
    const orgName = organizations[0].name || 'Eventbrite Organizasyonu';
    this.log(`Organizasyon bulundu: "${orgName}" (ID: ${orgId}). Etkinlik listesi çekiliyor...`);

    const eventsData = await this.fetchWithRetryAndTimeout(`https://www.eventbriteapi.com/v3/organizations/${orgId}/events/`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Accept': 'application/json'
      }
    });

    return {
      events: eventsData.events || [],
      organizationName: orgName
    };
  }

  /**
   * Eventbrite ham veri nesnelerini ortak modelimize (Opportunity) dönüştürür.
   */
  normalize(rawData) {
    const { events, organizationName } = rawData;
    return events.map(event => {
      const isOnline = event.online_event || false;
      const startDateTime = event.start?.local || event.start?.utc || new Date().toISOString();
      const deadlineDate = startDateTime.split('T')[0]; // format YYYY-MM-DD

      return {
        id: `eventbrite-${event.id}`,
        title: event.name?.text || 'Başlıksız Eventbrite Etkinliği',
        company: organizationName || 'Eventbrite',
        organization: organizationName || 'Eventbrite',
        category: 'etkinlik',
        source: 'Eventbrite',
        deadline: deadlineDate,
        isOnline: isOnline,
        location: isOnline ? 'Uzaktan / Online' : (event.venue?.name || 'Belirtilmedi'),
        description: event.description?.text || '',
        summary: event.summary || event.description?.text?.slice(0, 200) || '',
        originalUrl: event.url || null,
        sourceUrl: event.url || null,
        targetDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Endüstri Mühendisliği'],
        requiredDepartments: ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Endüstri Mühendisliği'],
        requiredYears: [1, 2, 3, 4],
        minGPA: 0.0,
        requiredSkills: [],
        requiredDocuments: ['cv'],
        careerImpact: 7,
        difficulty: 'Kolay',
        isActive: event.status === 'live',
      };
    });
  }

  /**
   * Test/Mock veri üretir (API anahtarı bulunmadığında fallback olarak).
   */
  generateMockData() {
    return [
      {
        title: 'Global AI Summit Istanbul 2026',
        company: 'AI Association Turkey',
        category: 'etkinlik',
        source: 'GlobalAISummit',
        deadline: '2026-11-05',
        location: 'Lütfi Kırdar Kongre Merkezi, İstanbul',
        isOnline: false,
        description: 'Yapay zeka alanındaki son gelişmelerin, LLM modellerinin ve sektörel dönüşümlerin tartışılacağı uluslararası konferans.',
        minGPA: 0.0,
        requiredSkills: ['python', 'machine_learning'],
        requiredDocuments: [],
        difficulty: 'Kolay',
        careerImpact: 8,
      },
      {
        title: 'AWS Student Technology Day',
        company: 'Amazon Web Services',
        category: 'etkinlik',
        source: 'AWS Events',
        deadline: '2026-08-20',
        location: 'Uzaktan / Online',
        isOnline: true,
        description: 'Öğrenciler için bulut bilişim, AWS mimarisi ve sunucusuz sistemler üzerine teknik oturumlar ve workshoplar serisi.',
        minGPA: 0.0,
        requiredSkills: ['aws', 'cloud'],
        requiredDocuments: [],
        difficulty: 'Kolay',
        careerImpact: 6,
      }
    ];
  }
}
