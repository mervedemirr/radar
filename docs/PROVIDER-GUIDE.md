# Provider Ekleme Rehberi

> **Kural**: Yeni bir veri kaynağı eklemek için yalnızca yeni bir Provider dosyası oluşturmak yeterlidir.  
> Ana sistemde **hiçbir değişiklik** yapılmasına gerek yoktur.

---

## 1. Tek Adımlı Provider Ekleme

```bash
# Şablonu kopyalayın
cp agents/providers/PROVIDER_TEMPLATE.js agents/providers/MeetupProvider.js
```

Dosyayı açın, aşağıdaki 4 bölümü doldurun:

```js
static metadata = {
  sourceId:       'meetup-api',        // Benzersiz ID
  name:           'Meetup',            // Kod içi kısa ad
  displayName:    'Meetup API',        // Admin Panel'de görünecek ad
  category:       'etkinlik',          // 'staj' | 'burs' | 'etkinlik' | 'hackathon'
  type:           'api',
  url:            'https://api.meetup.com/...',
  authType:       'oauth2',
  requiresApiKey: true,
  envKeyName:     'MEETUP_API_KEY',    // .env içindeki değişken adı
  cadence:        '180 dk',
  priority:       'medium',
  timeoutMs:      5000,
  retryCount:     3,
  isActive:       true,
};
```

```js
async fetch() {
  // API'nizi burada çağırın
  return await this.fetchWithRetryAndTimeout(this.metadata.url, {
    headers: { 'Authorization': `Bearer ${this.apiKey}` },
  });
}

normalize(rawData) {
  // rawData → Opportunity[] dönüşümü
  return rawData.events.map(e => ({
    title: e.name, company: e.group.name,
    category: 'etkinlik', source: 'Meetup',
    deadline: e.time, isOnline: false, ...
  }));
}

generateMockData() {
  return [{ title: 'Test Event', ... }]; // API yokken kullanılır
}
```

Server'ı yeniden başlatın:
```bash
node server.js
```

**Bu kadar.** Başka hiçbir dosyaya dokunmanıza gerek yoktur.

---

## 2. Otomatik Yayılma

Bir Provider dosyası `agents/providers/` klasörüne eklendiğinde **otomatik** gerçekleşenler:

| Adım | Ne Olur | Kim Yapar |
|---|---|---|
| **Keşif** | `*Provider.js` dosyası taranır | `ProviderRegistry.initialize()` |
| **Kayıt** | SourceManager'a eklenir (Admin Panel'de görünür) | `ProviderRegistry._registerProviderClass()` |
| **Bağlama** | İlgili Agent'a (kategori bazlı) bağlanır | `Agent.execute()` → `providerRegistry.getProvidersForCategory()` |
| **Pipeline** | Otomatik çalıştırılır | `OpportunityPipeline` |
| **Scheduler** | Mevcut zamanlama ile taranır | `AgentScheduler` |
| **Toggle** | Admin Panel'den aktif/pasif yapılabilir | `SourceManager.toggleSource()` |

---

## 3. Dosya Yapısı

```
agents/
├── providers/                    ← Provider Drop Zone (yalnızca buraya dosya ekleyin)
│   ├── EventbriteProvider.js     ← Mevcut örnek
│   ├── MeetupProvider.js         ← Eklediğiniz yeni provider
│   └── PROVIDER_TEMPLATE.js      ← Başlangıç şablonu (kopyalayın)
│
├── ProviderRegistry.js           ← Otomatik keşif motoru (değiştirmeyin)
├── BaseProvider.js               ← Temel sınıf (değiştirmeyin)
├── SourceManager.js              ← Kaynak yöneticisi (değiştirmeyin)
├── EventAgent.js                 ← etkinlik kategorisi (değiştirmeyin)
├── InternshipAgent.js            ← staj kategorisi (değiştirmeyin)
├── ScholarshipAgent.js           ← burs kategorisi (değiştirmeyin)
└── HackathonAgent.js             ← hackathon kategorisi (değiştirmeyin)
```

---

## 4. Kategori → Agent Eşleşmesi

| `metadata.category` | Agent | Scheduler Görevi |
|---|---|---|
| `'staj'` | `InternshipAgent` | `scheduler.addTask('staj', ...)` |
| `'burs'` | `ScholarshipAgent` | `scheduler.addTask('burs', ...)` |
| `'etkinlik'` | `EventAgent` | `scheduler.addTask('etkinlik', ...)` |
| `'hackathon'` | `HackathonAgent` | `scheduler.addTask('hackathon', ...)` |

---

## 5. `.env` Konfigürasyonu

`envKeyName` alanında belirttiğiniz değişkeni `.env.local` dosyasına ekleyin:

```env
# .env.local
MEETUP_API_KEY=your_real_api_key_here
MYSERVICE_API_KEY=another_key
```

API anahtarı eksikse Provider otomatik olarak `isActive: false` olur ve `generateMockData()` kullanılır.

---

## 6. Admin Panel'de Görünürlük

- **API Registry & Agent** sekmesi → Kaynağı görün, aktif/pasif yapın
- **Ajan Monitörü** sekmesi → Provider bazlı log ve istatistikleri izleyin
- **`GET /api/admin/providers`** → Tüm yüklü provider'ları JSON olarak listeler

---

## 7. Mevcut Provider'lar

| Provider | Kategori | API | Aktif |
|---|---|---|---|
| `EventbriteProvider` | etkinlik | Eventbrite API v3 | Evet (API key gerekli) |

*Bu tabloya her yeni Provider eklendiğinde bu satırı güncelleyin.*
