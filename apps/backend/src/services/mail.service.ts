import nodemailer from 'nodemailer';
import type { SendMailOptions, Transporter } from 'nodemailer';
import { IContactRequest } from '@portfolio/shared';

class MailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  public async sendContactNotification(payload: IContactRequest): Promise<void> {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      throw new Error('ADMIN_EMAIL is not configured');
    }

    const mailOptions: SendMailOptions = {
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      replyTo: payload.email,
      subject: `[Portfolio Contact] ${payload.subject}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2>Bạn có tin nhắn liên hệ mới từ Portfolio</h2>
          <p><strong>Người gửi:</strong> ${payload.name}</p>
          <p><strong>Email:</strong> ${payload.email}</p>
          <p><strong>Tiêu đề:</strong> ${payload.subject}</p>
          <hr />
          <p><strong>Nội dung:</strong></p>
          <p style="white-space: pre-line; background: #f4f4f5; padding: 12px; border-radius: 6px;">${payload.message}</p>
        </div>
      `,
    };

    await this.transporter.sendMail(mailOptions);
  }
}

export const mailService = new MailService();
