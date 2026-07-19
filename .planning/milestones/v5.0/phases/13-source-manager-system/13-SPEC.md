# Phase 13 SPEC: Backend Source Manager System

## 1. Goal
We want to implement a backend `SourceManager` class to centrally govern all opportunity data sources (API endpoints, RSS feeds, scrapers, etc.). 
The manager must validate and record metadata for each source, including:
- Name (Kaynak Adı)
- Category (Kategori: staj, burs, hackathon, etkinlik)
- Type (API veya Scraping tipi)
- URL (Bağlantı adresi)
- Active State (Aktif/Pasif)
- Interval Frequency (Tarama sıklığı)
- Last Scan Time (Son tarama tarihi)
- Last Success Time (Son başarılı tarama)
- Error Counter (Hata sayısı)

Strictly: adding new sources should only be possible through this structure via the `registerSource` method. No external APIs will be connected yet.

---

## 2. Technical Architecture & File Layout
We will add a new class file to the agents directory:
- **[SourceManager.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/SourceManager.js)**:
  - Class `SourceManager` with `sources` memory array.
  - Implements `registerSource(source)` with field presence validations and category/type constraint checks.
  - Exposes `getSources()`, `getSource(id)`, `toggleSource(id, isActive)`, and `updateScanMetrics(id, isSuccess, hasError)`.
  - Exposes `sourceManager` singleton.
- Export `sourceManager` through **[agents/index.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/agents/index.js)**.

---

## 3. Express Router Updates
In **[server.js](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/server.js)**:
- Import `sourceManager` from agents.
- Register endpoints:
  - `GET /api/admin/sources`: Returns the list of sources.
  - `POST /api/admin/sources`: Validates and registers a new source.
  - `POST /api/admin/sources/:id/toggle`: Toggles active status.

---

## 4. Frontend Integration
In **[AdminDashboard.tsx](file:///C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/components/AdminDashboard.tsx)**:
- Remove static `PLATFORM_SOURCES` usage.
- Expose state `sourcesList` fetched dynamically from the API.
- Add an interactive **"Yeni Kaynak Entegrasyonu"** form/popup in the Registry tab allowing administrators to dynamically append custom sources through the backend manager.
