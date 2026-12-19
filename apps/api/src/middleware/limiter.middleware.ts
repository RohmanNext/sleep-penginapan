import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';

export class LimiterMiddleware {
  public readonly apiLimiter: RateLimitRequestHandler;
  public readonly authLimiter: RateLimitRequestHandler;
  public readonly reportLimiter: RateLimitRequestHandler;

  constructor() {
    this.apiLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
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
      message: {
        message:
          'Too many support reports submitted. Please try again after 15 minutes.',
      },
    });
  }
}

export const limiterMiddleware = new LimiterMiddleware();
export const apiLimiter = limiterMiddleware.apiLimiter;
export const authLimiter = limiterMiddleware.authLimiter;
export const reportLimiter = limiterMiddleware.reportLimiter;
