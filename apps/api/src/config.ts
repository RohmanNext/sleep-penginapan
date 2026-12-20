import crypto from 'crypto';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'path';

const runtimeEnv = process.env.NODE_ENV || 'development';
const envFile = runtimeEnv === 'development' ? '.env' : '.env.production';

const envCandidates = [
  resolve(process.cwd(), `apps/api/${envFile}`),
  resolve(process.cwd(), `apps/api/${envFile}.local`),
  resolve(process.cwd(), `../api/${envFile}`),
  resolve(process.cwd(), `../api/${envFile}.local`),
  resolve(process.cwd(), envFile),
  resolve(process.cwd(), `${envFile}.local`),
  resolve(process.cwd(), `../../${envFile}`),
  resolve(process.cwd(), `../../${envFile}.local`),
  resolve(process.cwd(), '.env'),
  resolve(process.cwd(), '.env.local'),
  resolve(process.cwd(), '../../.env'),
  resolve(process.cwd(), '../../.env.local'),
  resolve(__dirname, `../${envFile}`),
  resolve(__dirname, `../${envFile}.local`),
  resolve(__dirname, '../.env'),
  resolve(__dirname, '../.env.local'),
];
for (const candidate of envCandidates) {
  loadEnv({ path: candidate });
}

const globalConfig = globalThis as unknown as {
  __ephemeralJwtSecret?: string;
  __warnedProdEnv?: boolean;
};

export class AppConfig {
  public readonly nodeEnv: string;
  public readonly port: number;
  public readonly jwtSecret: string;
  public readonly databaseUrl: string;
  public readonly directUrl: string;
  public readonly frontendUrl: string;
  public readonly appUrl: string;
  public readonly corsOrigins: string[];
  public readonly supabaseUrl: string;
  public readonly supabaseAnonKey: string;
  public readonly supabaseServiceKey: string;
  public readonly supabaseBucket: string;
  public readonly allowedDomains: string[];
  public readonly adminEmail: string;
  public readonly smtpHost: string;
  public readonly smtpPort: number;
  public readonly smtpSecure: boolean;
  public readonly smtpUser: string;
  public readonly smtpPass: string;
  public readonly smtpFrom: string;
  public readonly upstashUrl: string;
  public readonly upstashToken: string;

  private cleanEnv(value: string | undefined): string {
    if (!value) return '';
    const trimmed = value.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1).trim();
    }
    return trimmed;
  }

  constructor() {
    this.nodeEnv = process.env.NODE_ENV || 'development';
    this.port = Number(process.env.PORT) || 7000;
    this.jwtSecret = this.resolveJwtSecret();
    this.databaseUrl = this.cleanEnv(process.env.DATABASE_URL);
    this.directUrl = this.cleanEnv(process.env.DIRECT_URL);
    this.frontendUrl = this.cleanEnv(process.env.FE_URL) || 'http://localhost:3000';
    this.appUrl = this.cleanEnv(process.env.APP_URL);
    this.corsOrigins = this.buildCorsOrigins();
    this.supabaseUrl =
      this.cleanEnv(process.env.SUPABASE_URL) ||
      this.cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
    this.supabaseAnonKey = this.cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    this.supabaseServiceKey = this.cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
    this.supabaseBucket =
      this.cleanEnv(process.env.SUPABASE_STORAGE_BUCKET) || 'property-images';
    this.allowedDomains = this.buildAllowedDomains();
    this.adminEmail = this.cleanEnv(process.env.ADMIN_REPORT_EMAIL);
    this.smtpHost = process.env.SMTP_HOST?.trim() || '';
    this.smtpPort = Number(process.env.SMTP_PORT) || 587;
    const rawSecure = process.env.SMTP_SECURE?.trim().toLowerCase();
    this.smtpSecure =
      rawSecure === 'true'
        ? true
        : rawSecure === 'false'
          ? false
          : this.smtpPort === 465;
    this.smtpUser = process.env.SMTP_USER?.trim() || '';
    this.smtpPass = process.env.SMTP_PASS?.trim() || '';
    this.smtpFrom =
      process.env.SMTP_FROM?.trim() || '"Sleep App" <noreply@example.com>';
    this.upstashUrl = (process.env.UPSTASH_REDIS_REST_URL || '')
      .trim()
      .replace(/\/$/, '');
    this.upstashToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();

    this.warnMissingProd();
  }

  public getMissingProdVars(): string[] {
    const requiredKeys = [
      'DATABASE_URL',
      'DIRECT_URL',
      'JWT_SECRET',
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'FE_URL',
      'APP_URL',
      'CORS_ORIGINS',
    ];
    return requiredKeys.filter((key) => !process.env[key]?.trim());
  }

  public isSmtpReady(): boolean {
    return Boolean(this.smtpHost && this.smtpUser && this.smtpPass);
  }

  public isUpstashReady(): boolean {
    return Boolean(this.upstashUrl && this.upstashToken);
  }

  private warnMissingProd(): void {
    if (this.nodeEnv !== 'production' || globalConfig.__warnedProdEnv) {
      return;
    }
    globalConfig.__warnedProdEnv = true;
    const missing = this.getMissingProdVars();
    if (missing.length > 0) {
      console.warn(
        `[Config] Missing production environment variables: ${missing.join(', ')}`,
      );
    }
  }

  private resolveJwtSecret(): string {
    const envSecret = process.env.JWT_SECRET?.trim();
    if (envSecret && envSecret.length >= 16) {
      return envSecret;
    }
    if (this.nodeEnv === 'production') {
      console.warn(
        '[Security] JWT_SECRET is missing or shorter than 16 characters; using an ephemeral secret. Sessions will reset on restart.',
      );
    }
    if (!globalConfig.__ephemeralJwtSecret) {
      globalConfig.__ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');
    }
    return globalConfig.__ephemeralJwtSecret;
  }

  private buildCorsOrigins(): string[] {
    const origins = new Set<string>([
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ]);
    if (this.frontendUrl) origins.add(this.frontendUrl.replace(/\/$/, ''));
    if (this.appUrl) origins.add(this.appUrl.replace(/\/$/, ''));
    const vercelHosts = [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ];
    for (const host of vercelHosts) {
      if (host) {
        const clean = host.replace(/^https?:\/\//, '').replace(/\/$/, '');
        if (clean) origins.add(`https://${clean}`);
      }
    }
    const extra = process.env.CORS_ORIGINS || '';
    for (const item of extra.split(',')) {
      const cleaned = item.trim().replace(/\/$/, '');
      if (cleaned) origins.add(cleaned);
    }
    return Array.from(origins);
  }

  private buildAllowedDomains(): string[] {
    const domains = new Set<string>([
      'lh3.googleusercontent.com',
      'googleusercontent.com',
      'images.unsplash.com',
    ]);
    if (this.supabaseUrl) {
      try {
        const host = new URL(this.supabaseUrl).hostname;
        if (host) domains.add(host);
      } catch {
        // Ignore invalid URL
      }
    }
    const extra = process.env.ALLOWED_IMAGE_DOMAINS || '';
    for (const item of extra.split(',')) {
      const cleaned = item.trim().toLowerCase();
      if (cleaned) domains.add(cleaned);
    }
    return Array.from(domains);
  }
}

export const appConfig = new AppConfig();
export const NODE_ENV = appConfig.nodeEnv;
export const PORT = appConfig.port;
export const JWT_SECRET = appConfig.jwtSecret;
export const DATABASE_URL = appConfig.databaseUrl;
