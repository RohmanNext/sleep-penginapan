import { sendReportEmail } from '../utils/mail';
import { ServiceError } from '../utils/service-error';

export interface ReportInput {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export class ReportService {
  private cleanLine(value: string): string {
    return value.replace(/[\r\n\0]+/g, ' ').trim();
  }

  public async sendReport(input: ReportInput): Promise<void> {
    if (!input.name || typeof input.name !== 'string' || !input.name.trim()) {
      throw new ServiceError(400, 'Name is required.');
    }
    if (
      !input.email ||
      typeof input.email !== 'string' ||
      !input.email.trim()
    ) {
      throw new ServiceError(400, 'Email is required.');
    }

    const name = this.cleanLine(input.name);
    const email = this.cleanLine(input.email);
    if (name.length > 120) {
      throw new ServiceError(400, 'Name must be 120 characters or fewer.');
    }
    if (email.length > 254) {
      throw new ServiceError(400, 'Email must be 254 characters or fewer.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ServiceError(400, 'Invalid email format.');
    }

    if (
      !input.subject ||
      typeof input.subject !== 'string' ||
      !input.subject.trim()
    ) {
      throw new ServiceError(400, 'Subject is required.');
    }

    if (
      !input.message ||
      typeof input.message !== 'string' ||
      !input.message.trim()
    ) {
      throw new ServiceError(400, 'Message is required.');
    }

    const subject = this.cleanLine(input.subject);
    const message = input.message.replace(/\0+/g, '').trim();
    if (subject.length > 150) {
      throw new ServiceError(400, 'Subject must be 150 characters or fewer.');
    }
    if (message.length > 5000) {
      throw new ServiceError(400, 'Message must be 5000 characters or fewer.');
    }

    await sendReportEmail({
      name,
      email,
      subject,
      message,
    });
  }
}
