import { Injectable, Logger } from '@nestjs/common';

/**
 * Каналы уведомлений (ADR-035). Email: Brevo REST (free tier) при наличии
 * BREVO_API_KEY, иначе лог в консоль API. SMS: только лог на MVP; боевой
 * шлюз — Этап 10 (ADR-027, бюджет 0, см. docs/LEGAL_ENTITY.md).
 * Никаких платных зависимостей в package.json (ADR-003).
 */
@Injectable()
export class NotifierService {
  private readonly log = new Logger('Notifier');
  private readonly appUrl = process.env.APP_URL ?? 'http://localhost:3000';

  async sendEmail(
    to: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    const key = process.env.BREVO_API_KEY;
    if (!key) {
      this.log.log(
        `[dev-email] to=${to} subject="${subject}"\n${text}\n${html}`,
      );
      return;
    }
    const fromRaw = process.env.BREVO_FROM ?? 'no-reply@put.local';
    const fromEmail = fromRaw.includes('<')
      ? fromRaw.split('<')[1].replace('>', '')
      : fromRaw;
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'ПУТЬ', email: fromEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });
    if (!res.ok) {
      this.log.error(`Brevo ${res.status}: ${await res.text()}`);
      throw new Error('email_send_failed');
    }
  }

  /** Ссылка подтверждения email (verify_email / change_email). */
  emailLink(token: string): string {
    return `${this.appUrl}/verify-email?token=${encodeURIComponent(token)}`;
  }

  /** SMS на MVP = лог; код возвращается в dev-ответ, чтобы подставить в форму. */
  sendPhoneCode(to: string, code: string): void {
    this.log.log(
      `[dev-sms] to=${to} code=${code} (боевой шлюз — Этап 10, ADR-027)`,
    );
  }
}
