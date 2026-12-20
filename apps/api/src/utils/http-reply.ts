import { Response } from 'express';
import { ServiceError } from './service-error';

export class HttpReply {
  private static isDatabaseUnavailable(error: unknown): boolean {
    if (!error || typeof error !== 'object') return false;
    const err = error as { name?: string; code?: string; message?: string };
    if (
      err.name === 'PrismaClientInitializationError' ||
      err.name === 'PrismaClientRustPanicError'
    ) {
      return true;
    }
    if (err.code === 'P1001' || err.code === 'P1002' || err.code === 'P1003') {
      return true;
    }
    const msg = typeof err.message === 'string' ? err.message : '';
    return (
      msg.includes("Can't reach database server") ||
      msg.includes('Environment variable not found: DATABASE_URL')
    );
  }

  private static getSafeDbHint(error: unknown): string {
    if (!error || typeof error !== 'object') {
      return 'Check DATABASE_URL in Vercel Environment Variables and redeploy.';
    }
    const err = error as { code?: string; message?: string };
    const msg = typeof err.message === 'string' ? err.message : '';
    if (msg.includes('Environment variable not found: DATABASE_URL')) {
      return 'DATABASE_URL is missing in this deployment. Set it for Production in Vercel and redeploy.';
    }
    if (err.code === 'P1000' || msg.includes('Authentication failed')) {
      return 'Database authentication failed. Verify the Supabase password (URL-encode special characters like @ as %40).';
    }
    if (err.code === 'P1001' || msg.includes("Can't reach database server")) {
      return 'Cannot reach database host. On Vercel, use Supabase Transaction Pooler (port 6543 with ?pgbouncer=true&connection_limit=1) instead of direct port 5432.';
    }
    if (err.code === 'P1002') {
      return 'Database connection timed out. Verify your Supabase project is active and using Pooler port 6543.';
    }
    if (err.code === 'P1003') {
      return 'Target database does not exist in DATABASE_URL.';
    }
    return 'Check Supabase DATABASE_URL configuration and redeploy.';
  }

  public static handleError(res: Response, error: unknown): Response {
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).send({
        message: error.message,
        ...(error.extra || {}),
      });
    }
    if (HttpReply.isDatabaseUnavailable(error)) {
      const msg =
        error && typeof error === 'object' && 'message' in error
          ? String((error as { message?: unknown }).message || '')
          : '';
      if (msg.includes('Environment variable not found: DATABASE_URL')) {
        console.warn(
          '[Database] DATABASE_URL is not configured. Returning 503 for database-dependent request.',
        );
      } else {
        console.error('[Database] Connection unavailable:', error);
      }
      return res.status(503).send({
        message: 'Database connection unavailable. Please check Supabase DATABASE_URL configuration.',
        hint: HttpReply.getSafeDbHint(error),
      });
    }
    console.error('[API] Unhandled error:', error);
    return res.status(500).send({ message: 'Internal server error.' });
  }
}
