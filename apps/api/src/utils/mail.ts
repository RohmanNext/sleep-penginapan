import fs from 'fs';
import handlebars from 'handlebars';
import nodemailer from 'nodemailer';
import path from 'path';
import { appConfig } from '../config';

export interface EmailTemplateData {
  name: string;
  title: string;
  message: string;
  link?: string;
  buttonText?: string;
  email?: string;
}

export interface ReportEmailData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export class MailHelper {
  private readonly transporter: nodemailer.Transporter | null;

  constructor() {
    const hasCredentials = Boolean(
      process.env.SMTP_USER && process.env.SMTP_PASS,
    );
    this.transporter = hasCredentials
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
          port: Number(process.env.SMTP_PORT) || 2525,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        })
      : null;
  }

  public isSmtpEnabled(): boolean {
    return this.transporter !== null;
  }

  private sanitizeHeader(value: string): string {
    return value.replace(/[\r\n\0]+/g, ' ').trim();
  }

  private loadTemplate(
    fileNames: string[],
    fallbackHtml: string,
  ): handlebars.TemplateDelegate {
    for (const fileName of fileNames) {
      const fullPath = path.join(
        /*turbopackIgnore: true*/ __dirname,
        '../templates',
        fileName,
      );
      if (fs.existsSync(fullPath)) {
        return handlebars.compile(fs.readFileSync(fullPath, 'utf-8'));
      }
    }
    return handlebars.compile(fallbackHtml);
  }

  public async sendEmail(
    to: string,
    subject: string,
    templateData: EmailTemplateData,
    templateType: 'ResetPass' | 'VerifyEmail' = 'VerifyEmail',
    from?: string,
  ) {
    const fallback = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>{{title}}</h2>
        <p>Hello {{name}},</p>
        <p>{{message}}</p>
        {{#if link}}<p><a href="{{link}}">{{buttonText}}</a></p>{{/if}}
      </div>
    `;
    const template = this.loadTemplate(
      [`${templateType}.hbs`, 'report.hbs'],
      fallback,
    );
    const html = template({ ...templateData, subject });

    if (!this.transporter) {
      return { messageId: 'mock-email-id', accepted: [to] };
    }

    const safeSubject = this.sanitizeHeader(subject);
    const safeTo = this.sanitizeHeader(to);
    const safeFrom = this.sanitizeHeader(from || appConfig.smtpFrom);

    return this.transporter.sendMail({
      from: safeFrom,
      to: safeTo,
      subject: safeSubject,
      html,
    });
  }

  public async sendReport(templateData: ReportEmailData) {
    const fallback = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>New Support Report</h2>
        <p><strong>Name:</strong> {{name}}</p>
        <p><strong>Email:</strong> {{email}}</p>
        <p><strong>Subject:</strong> {{subject}}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">{{message}}</p>
      </div>
    `;
    const template = this.loadTemplate(['report.hbs', 'Report.hbs'], fallback);
    const html = template(templateData);
    const toEmail = appConfig.adminEmail;

    if (!this.transporter || !toEmail) {
      return {
        messageId: 'mock-report-email-id',
        accepted: toEmail ? [toEmail] : [],
      };
    }

    const safeSubject = this.sanitizeHeader(templateData.subject);
    const safeFrom = this.sanitizeHeader(appConfig.smtpFrom);
    const safeTo = this.sanitizeHeader(toEmail);

    return this.transporter.sendMail({
      from: safeFrom,
      to: safeTo,
      subject: `[Report] ${safeSubject}`,
      html,
    });
  }
}

export const mailHelper = new MailHelper();

export const sendEmailTemplate = (
  to: string,
  subject: string,
  templateData: EmailTemplateData,
  templateType: 'ResetPass' | 'VerifyEmail' = 'VerifyEmail',
  from?: string,
) => mailHelper.sendEmail(to, subject, templateData, templateType, from);

export const sendReportEmail = (templateData: ReportEmailData) =>
  mailHelper.sendReport(templateData);
