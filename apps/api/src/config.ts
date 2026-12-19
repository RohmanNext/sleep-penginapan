import crypto from 'crypto';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'path';

const runtimeEnv = process.env.NODE_ENV || 'development';
const envFile = runtimeEnv === 'development' ? '.env' : '.env.production';

// Load root and API environment files before reading any variables
loadEnv({ path: resolve(__dirname, `../../../${envFile}`) });
loadEnv({ path: resolve(__dirname, `../${envFile}`), override: true });
loadEnv({ path: resolve(__dirname, `../${envFile}.local`), override: true });

const globalConfig = globalThis as unknown as { __ephemeralJwtSecret?: string };

export class AppConfig {
  public readonly nodeEnv: string;
  public readonly port: number;
  public readonly jwtSecret: string;
  public readonly databaseUrl: string;
  public readonly frontendUrl: string;
  public readonly appUrl: string;
  public readonly corsOrigins: string[];
  public readonly supabaseUrl: string;
  public readonly supabaseAnonKey: string;
  public readonly supabaseServiceKey: string;
  public readonly supabaseBucket: string;
  public readonly allowedDomains: string[];
  public readonly adminEmail: string;
  public readonly smtpFrom: string;

  constructor() {
    this.nodeEnv = process.env.NODE_ENV || 'development';
    this.port = Number(process.env.PORT) || 7000;
    this.jwtSecret = this.resolveJwtSecret();
    this.databaseUrl = process.env.DATABASE_URL || '';
    this.frontendUrl = process.env.FE_URL || 'http://localhost:3000';
    this.appUrl = process.env.APP_URL || '';
    this.corsOrigins = this.buildCorsOrigins();
    this.supabaseUrl =
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    this.supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    this.supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    this.supabaseBucket = process.env.SUPABASE_STORAGE_BUCKET || 'property-images';
    this.allowedDomains = this.buildAllowedDomains();
    this.adminEmail = process.env.ADMIN_REPORT_EMAIL || '';
    this.smtpFrom =
      process.env.SMTP_FROM || '"Sleep App" <noreply@example.com>';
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
