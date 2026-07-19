/**
 * agents/NotificationEngine.js
 * ─────────────────────────────────────────────────────────────────
 * Bildirim Motoru (Notification Engine) Sınıfı.
 * Öğrencilere In-App (Uygulama İçi), Mail (E-posta) ve Push bildirimleri
 * gönderebilecek şekilde genişletilebilir bir yapıda tasarlanmıştır.
 * İlk aşamada yalnızca In-App bildirimleri veritabanına kaydeder.
 */
export class NotificationEngine {
  constructor() {
    this.name = 'Notification Engine';
  }

  /**
   * Bildirim gönderimini tetikler.
   * @param {object} db - Supabase database client
   * @param {object} payload - { clerkUserId, title, message, channels: string[] }
   */
  async sendNotification(db, { clerkUserId, title, message, channels = ['in-app'] }) {
    console.log(`[${this.name}] Bildirim tetiklendi. Alıcı: ${clerkUserId}, Kanallar: ${channels.join(', ')}`);

    for (const channel of channels) {
      try {
        if (channel === 'in-app') {
          await this.sendInApp(db, clerkUserId, title, message);
        } else if (channel === 'mail') {
          this.sendMail(clerkUserId, title, message);
        } else if (channel === 'push') {
          this.sendPush(clerkUserId, title, message);
        }
      } catch (err) {
        console.error(`[${this.name}] HATA: Kanal '${channel}' üzerinden gönderim başarısız:`, err.message);
      }
    }
  }

  /**
   * Veritabanına uygulama içi (In-App) bildirim kaydeder.
   */
  async sendInApp(db, clerkUserId, title, message) {
    if (!db) {
      console.log(`[${this.name}] [SİMÜLASYON In-App] Alıcı: ${clerkUserId}, Başlık: "${title}", Mesaj: "${message}"`);
      return;
    }

    const row = {
      clerk_user_id: clerkUserId,
      title,
      message,
      type: 'in-app',
      is_read: false,
      created_at: new Date().toISOString()
    };

    const { error } = await db.from('notifications').insert(row);

    if (error) {
      if (error.code === '42P01') {
        console.warn(`[${this.name}] [In-App UYARI] 'notifications' tablosu bulunamadı. Bildirim simüle edildi.`);
      } else {
        throw error;
      }
    } else {
      console.log(`[${this.name}] In-App Bildirim veritabanına kaydedildi. Alıcı: ${clerkUserId}`);
    }
  }

  /**
   * E-posta (Mail) bildirim kanalı (Genişletilebilir taslak).
   */
  sendMail(clerkUserId, title, message) {
    // İleride Mailgun, Sendgrid veya Nodemailer entegrasyonu buraya yerleştirilecek
    console.log(`[${this.name}] [E-POSTA DEAKTİF] Alıcı: ${clerkUserId}, Konu: "${title}", İçerik: "${message}"`);
  }

  /**
   * Push bildirim kanalı (Genişletilebilir taslak).
   */
  sendPush(clerkUserId, title, message) {
    // İleride Web Push veya Firebase Cloud Messaging (FCM) buraya yerleştirilecek
    console.log(`[${this.name}] [PUSH DEAKTİF] Alıcı: ${clerkUserId}, Başlık: "${title}", İçerik: "${message}"`);
  }
}

export const notificationEngine = new NotificationEngine();
