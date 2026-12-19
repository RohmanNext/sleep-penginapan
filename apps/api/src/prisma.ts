import { PrismaClient } from '@prisma/client';
import { DATABASE_URL } from './config';
import { DbClient } from './types/db.types';

const globalForPrisma = globalThis as unknown as {
  __realPrisma?: PrismaClient;
  __warnedMissingDb?: boolean;
};

export function isDatabaseConfigured(): boolean {
  const activeUrl = (process.env.DATABASE_URL?.trim() || DATABASE_URL).trim();
  return PrismaFactory.isLiveUrl(activeUrl);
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
    if (!isDatabaseConfigured() && !globalForPrisma.__warnedMissingDb) {
      globalForPrisma.__warnedMissingDb = true;
      console.warn(
        '[Database] DATABASE_URL is missing or not a valid PostgreSQL/Supabase URL. Database-backed actions require DATABASE_URL to be configured.',
      );
    }

    if (!globalForPrisma.__realPrisma) {
      globalForPrisma.__realPrisma = new PrismaClient();
    }

    return globalForPrisma.__realPrisma as unknown as DbClient;
  }
}

const prisma: DbClient = PrismaFactory.createClient();
export default prisma;
