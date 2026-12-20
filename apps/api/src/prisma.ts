import { PrismaClient } from '@prisma/client';
import { DATABASE_URL } from './config';
import { DbClient } from './types/db.types';

const globalForPrisma = globalThis as unknown as {
  __realPrisma?: PrismaClient;
  __warnedMissingDb?: boolean;
};

export function getCleanDatabaseUrl(): string {
  let raw = (DATABASE_URL || process.env.DATABASE_URL || '').trim();
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    raw = raw.slice(1, -1).trim();
  }
  if (
    raw.includes('.pooler.supabase.com:6543') &&
    !raw.toLowerCase().includes('pgbouncer=true')
  ) {
    const sep = raw.includes('?') ? '&' : '?';
    raw = `${raw}${sep}pgbouncer=true&connection_limit=1`;
  }
  return raw;
}

export function isDatabaseConfigured(): boolean {
  return PrismaFactory.isLiveUrl(getCleanDatabaseUrl());
}

export class PrismaFactory {
  public static isLiveUrl(url: string): boolean {
    if (!url) return false;
    const lower = url.toLowerCase();
    if (!lower.startsWith('postgres://') && !lower.startsWith('postgresql://')) {
      return false;
    }
    if (
      lower.includes('user:password@localhost') ||
      lower.includes('[your-password]')
    ) {
      return false;
    }
    return true;
  }

  public static createClient(): DbClient {
    const cleanUrl = getCleanDatabaseUrl();
    if (!PrismaFactory.isLiveUrl(cleanUrl) && !globalForPrisma.__warnedMissingDb) {
      globalForPrisma.__warnedMissingDb = true;
      console.warn(
        '[Database] DATABASE_URL is missing or not a valid PostgreSQL/Supabase URL. Database-backed actions require DATABASE_URL to be configured.',
      );
    }

    if (!globalForPrisma.__realPrisma) {
      globalForPrisma.__realPrisma = PrismaFactory.isLiveUrl(cleanUrl)
        ? new PrismaClient({ datasources: { db: { url: cleanUrl } } })
        : new PrismaClient();
    }

    return globalForPrisma.__realPrisma as unknown as DbClient;
  }
}

const prisma: DbClient = PrismaFactory.createClient();
export default prisma;
