import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import handlebars from 'handlebars';

const hasSmtpCredentials = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter: nodemailer.Transporter | null = null;

if (hasSmtpCredentials) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT) || 2525,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function loadTemplate(fileNames: string[], fallbackHtml: string) {
  for (const fileName of fileNames) {
    const fullPath = path.join(/*turbopackIgnore: true*/ __dirname, '../templates', fileName);
    if (fs.existsSync(fullPath)) {
      return handlebars.compile(fs.readFileSync(fullPath, 'utf-8'));
    }
  }
  return handlebars.compile(fallbackHtml);
}

export const sendEmailTemplate = async (
  to: string,
  subject: string,
  templateData: {
    name: string;
    title: string;
    message: string;
    link?: string;
    buttonText?: string;
    email?: string;
  },
  templateType: 'ResetPass' | 'VerifyEmail' = 'VerifyEmail',
  from?: string
) => {
  const fallback = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
      <h2>{{title}}</h2>
      <p>Halo {{name}},</p>
      <p>{{message}}</p>
      {{#if link}}<p><a href="{{link}}">{{buttonText}}</a></p>{{/if}}
    </div>
  `;
  const template = loadTemplate([`${templateType}.hbs`, 'report.hbs'], fallback);
  const html = template({ ...templateData, subject });

  if (!transporter) {
    console.log(`[Mock Mail] To: ${to} | Subject: ${subject}`);
    return { messageId: 'mock-email-id', accepted: [to] };
  }

  return transporter.sendMail({
    from: from || process.env.SMTP_FROM || '"Penginapan App" <noreply@penginapanapp.com>',
    to,
    subject,
    html,
  });
};

export const sendReportEmail = async (templateData: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => {
  const fallback = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
      <h2>Laporan Masalah Baru</h2>
      <p><strong>Nama:</strong> {{name}}</p>
      <p><strong>Email:</strong> {{email}}</p>
      <p><strong>Subjek:</strong> {{subject}}</p>
      <p><strong>Pesan:</strong></p>
      <p style="white-space: pre-wrap;">{{message}}</p>
    </div>
  `;
  const template = loadTemplate(['report.hbs', 'Report.hbs'], fallback);
  const html = template(templateData);
  const toEmail = process.env.ADMIN_REPORT_EMAIL || 'bluekraken99999@gmail.com';

  if (!transporter) {
    console.log(`[Mock Report Mail] From: ${templateData.email} | Subject: ${templateData.subject}`);
    return { messageId: 'mock-report-email-id', accepted: [toEmail] };
  }

  return transporter.sendMail({
    from: '"Report System" <noreply@penginapanapp.com>',
    to: toEmail,
    subject: `[Report] ${templateData.subject}`,
    html,
  });
};
