import rateLimit, {
  IncrementResponse,
  Options,
  RateLimitRequestHandler,
  Store,
} from 'express-rate-limit';
import { appConfig } from '../config';

const globalLimiter = globalThis as unknown as {
  __warnedMemoryLimit?: boolean;
};

interface UpstashItem {
  result?: number | string | null;
  error?: string;
}

export class UpstashStore implements Store {
  public readonly localKeys = false;
  public readonly prefix: string;
  private readonly restUrl: string;
  private readonly restToken: string;
  private windowMs: number;

  constructor(prefix: string, restUrl: string, restToken: string, windowMs: number) {
    this.prefix = prefix;
    this.restUrl = restUrl.replace(/\/$/, '');
    this.restToken = restToken;
    this.windowMs = windowMs;
  }

  public init(options: Options): void {
    if (typeof options.windowMs === 'number' && options.windowMs > 0) {
      this.windowMs = options.windowMs;
    }
  }

  private buildKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  private async runPipeline(commands: Array<Array<string | number>>): Promise<UpstashItem[] | null> {
    try {
      const res = await fetch(`${this.restUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.restToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commands),
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as UpstashItem[];
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }

  public async increment(key: string): Promise<IncrementResponse> {
    const namespaced = this.buildKey(key);
    const results = await this.runPipeline([
      ['INCR', namespaced],
      ['PTTL', namespaced],
    ]);

    if (!results || results.length < 2 || results[0]?.error) {
      return {
        totalHits: 1,
        resetTime: new Date(Date.now() + this.windowMs),
      };
    }

    const totalHits = Number(results[0]?.result ?? 1);
    const ttl = Number(results[1]?.result ?? -1);

    if (ttl < 0 || totalHits === 1) {
      await this.runPipeline([['PEXPIRE', namespaced, this.windowMs]]);
    }

    const remainingMs = ttl > 0 ? ttl : this.windowMs;
    return {
      totalHits: Number.isFinite(totalHits) && totalHits > 0 ? totalHits : 1,
      resetTime: new Date(Date.now() + remainingMs),
    };
  }

  public async decrement(key: string): Promise<void> {
    await this.runPipeline([['DECR', this.buildKey(key)]]);
  }

  public async resetKey(key: string): Promise<void> {
    await this.runPipeline([['DEL', this.buildKey(key)]]);
  }
}

export class LimiterMiddleware {
  public readonly apiLimiter: RateLimitRequestHandler;
  public readonly authLimiter: RateLimitRequestHandler;
  public readonly reportLimiter: RateLimitRequestHandler;

  constructor() {
    if (
      appConfig.nodeEnv === 'production' &&
      !appConfig.isUpstashReady() &&
      !globalLimiter.__warnedMemoryLimit
    ) {
      globalLimiter.__warnedMemoryLimit = true;
      console.warn(
        '[Security] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not configured; falling back to in-memory rate limiting.',
      );
    }

    this.apiLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      store: this.createStore('rl:api:', 60 * 1000),
      message: {
        message:
          'Too many requests from this IP, please try again after 1 minute.',
      },
    });

    this.authLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 15,
      standardHeaders: true,
      legacyHeaders: false,
      store: this.createStore('rl:auth:', 60 * 1000),
      message: {
        message:
          'Too many authentication attempts. Please try again after 1 minute.',
      },
    });

    this.reportLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 5,
      standardHeaders: true,
      legacyHeaders: false,
      store: this.createStore('rl:report:', 15 * 60 * 1000),
      message: {
        message:
          'Too many support reports submitted. Please try again after 15 minutes.',
      },
    });
  }

  private createStore(prefix: string, windowMs: number): Store | undefined {
    if (!appConfig.isUpstashReady()) {
      return undefined;
    }
    return new UpstashStore(
      prefix,
      appConfig.upstashUrl,
      appConfig.upstashToken,
      windowMs,
    );
  }
}

export const limiterMiddleware = new LimiterMiddleware();
export const apiLimiter = limiterMiddleware.apiLimiter;
export const authLimiter = limiterMiddleware.authLimiter;
export const reportLimiter = limiterMiddleware.reportLimiter;
