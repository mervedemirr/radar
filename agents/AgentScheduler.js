/**
 * agents/AgentScheduler.js
 * ─────────────────────────────────────────────────────────────────
 * Ölçeklenebilir, genişletilebilir zamanlayıcı (Scheduler) motoru.
 * Ajanların belirli saatlerde veya periyotlarda otomatik çalışmasını koordine eder.
 * Harici paket bağımlılığı olmadan saf JavaScript ile tasarlanmıştır.
 */
export class AgentScheduler {
  constructor(registry, dbClient) {
    this.registry = registry;
    this.db = dbClient;
    this.tasks = []; // { key, schedule: { type, value }, lastRun: Date, runCount: number }
    this.timerId = null;
    this.isChecking = false;
  }

  /**
   * Yeni bir görev ekler.
   * @param {string} key - registry'deki crawler anahtarı ('staj', 'burs', vb.)
   * @param {object} scheduleConfig - { type: 'hours' | 'interval', value: any }
   */
  addTask(key, scheduleConfig) {
    this.tasks.push({
      key,
      schedule: scheduleConfig,
      lastRun: null,
      runCount: 0
    });
    console.log(`[AgentScheduler] Görev kaydedildi: '${key}' için Zamanlama:`, scheduleConfig);
  }

  /**
   * Zamanlayıcıyı başlatır (dakikada bir kontrol eder).
   */
  start() {
    if (this.timerId) return;
    this.timerId = setInterval(() => this.tick(), 60000); // 60 saniyede bir tetiklenir
    console.log('[AgentScheduler] Ajan zamanlama servisi arka planda başlatıldı.');
    // İlk kontrolü hemen yapalım
    this.tick();
  }

  /**
   * Zamanlayıcıyı durdurur.
   */
  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
      console.log('[AgentScheduler] Ajan zamanlama servisi durduruldu.');
    }
  }

  /**
   * Her dakika tetiklenen zamanlama kontrol döngüsü.
   */
  async tick() {
    if (this.isChecking) return;
    this.isChecking = true;

    const now = new Date();
    
    for (const task of this.tasks) {
      if (this.shouldRun(task, now)) {
        task.lastRun = now;
        task.runCount++;
        await this.executeTask(task.key);
      }
    }

    this.isChecking = false;
  }

  /**
   * Görevin şu an çalışması gerekip gerekmediğini denetler.
   */
  shouldRun(task, date) {
    const currentHour = date.getHours();
    const currentMinute = date.getMinutes();

    // Aynı dakika içinde mükerrer tetiklenmeyi engelle
    if (task.lastRun && 
        task.lastRun.getFullYear() === date.getFullYear() &&
        task.lastRun.getMonth() === date.getMonth() &&
        task.lastRun.getDate() === date.getDate() &&
        task.lastRun.getHours() === currentHour &&
        task.lastRun.getMinutes() === currentMinute) {
      return false;
    }

    const { type, value } = task.schedule;

    if (type === 'hours') {
      // value: [12, 15, 18] gibi belirli saat dizileri.
      // Yalnızca o saatlerin 0. dakikasında (örn: 12:00, 15:00, 18:00) çalışır.
      return value.includes(currentHour) && currentMinute === 0;
    }

    if (type === 'interval') {
      // value: Dakika cinsinden aralık, örn: 60 (saatte bir)
      if (!task.lastRun) return true; // İlk çalıştırmada hemen başla
      const diffMs = date.getTime() - task.lastRun.getTime();
      const diffMinutes = diffMs / (1000 * 60);
      return diffMinutes >= value;
    }

    return false;
  }

  /**
   * Görevin zamanı geldiğinde pipeline'ı tetikler.
   */
  async executeTask(key) {
    console.log(`[AgentScheduler] ZAMANLAYICI TETİKLEDİ: '${key}' için ajan boru hattı başlatılıyor...`);
    try {
      const result = await this.registry.runPipeline(key, this.db);
      console.log(`[AgentScheduler] BAŞARILI: Scheduled task '${key}' tamamlandı. Eklenen veri: ${result.writtenCount}`);
    } catch (error) {
      console.error(`[AgentScheduler] ZAMANLANMIŞ İŞLEM HATASI '${key}':`, error.message);
    }
  }

  /**
   * Bir sonraki tahmini çalışma zamanını hesaplar.
   */
  getNextRunTime(task, now = new Date()) {
    const { type, value } = task.schedule;
    
    if (type === 'hours') {
      const sortedHours = [...value].sort((a, b) => a - b);
      const currentHour = now.getHours();

      for (const targetHour of sortedHours) {
        if (targetHour > currentHour || (targetHour === currentHour && now.getMinutes() === 0)) {
          const nextRun = new Date(now);
          nextRun.setHours(targetHour, 0, 0, 0);
          return nextRun;
        }
      }
      
      // Ertesi günün ilk saati
      const nextRun = new Date(now);
      nextRun.setDate(now.getDate() + 1);
      nextRun.setHours(sortedHours[0], 0, 0, 0);
      return nextRun;
    }

    if (type === 'interval') {
      if (!task.lastRun) return now;
      return new Date(task.lastRun.getTime() + value * 60 * 1000);
    }

    return null;
  }

  /**
   * Arayüzün durum sorgulaması için verileri formatlar.
   */
  getStatusList() {
    const now = new Date();
    return this.tasks.map(t => ({
      key: t.key,
      scheduleType: t.schedule.type,
      scheduleValue: t.schedule.value,
      lastRun: t.lastRun ? t.lastRun.toISOString() : null,
      nextRun: this.getNextRunTime(t, now)?.toISOString() || null,
      runCount: t.runCount
    }));
  }
}
