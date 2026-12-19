import cors from 'cors';
import express, {
  Express,
  json,
  NextFunction,
  Request,
  Response,
  urlencoded,
} from 'express';
import helmet from 'helmet';
import { appConfig, PORT } from './config';
import { AuthController } from './controllers/auth.controller';
import { BalanceController } from './controllers/balance.controller';
import { CuponController } from './controllers/cupon.controller';
import { MediaController } from './controllers/media.controller';
import { PenginapanController } from './controllers/penginapan.controller';
import { ReportController } from './controllers/report.controller';
import { ReviewController } from './controllers/review.controller';
import { TransaksiBalanceController } from './controllers/transaksi-balance.controller';
import { TransaksiPenginapanController } from './controllers/transaksi-penginapan.controller';
import { TransaksiTopupController } from './controllers/transaksi-topup.controller';
import { UserController } from './controllers/user.controller';
import { AuthMiddleware } from './middleware/auth.middleware';
import { LimiterMiddleware } from './middleware/limiter.middleware';
import { SecurityGuard } from './middleware/security.middleware';
import prisma from './prisma';
import { AuthRouter } from './routers/auth.router';
import { BalanceRouter } from './routers/balance.router';
import { CuponRouter } from './routers/cupon.router';
import { MediaRouter } from './routers/media.router';
import { PenginapanRouter } from './routers/penginapan.router';
import { ReportRouter } from './routers/report.router';
import { ReviewRouter } from './routers/review.router';
import { TransaksiBalanceRouter } from './routers/transaksi-balance.router';
import { TransaksiPenginapanRouter } from './routers/transaksi-penginapan.router';
import { TransaksiTopupRouter } from './routers/transaksi-topup.router';
import { UserRouter } from './routers/user.router';
import { AuthService } from './services/auth.service';
import { BalanceService } from './services/balance.service';
import { BookingService } from './services/booking.service';
import { CuponService } from './services/cupon.service';
import { MediaService } from './services/media.service';
import { PenginapanService } from './services/penginapan.service';
import { ReportService } from './services/report.service';
import { ReviewService } from './services/review.service';
import { SupabaseService } from './services/supabase.service';
import { TransaksiBalanceService } from './services/transaksi-balance.service';
import { TransaksiTopupService } from './services/transaksi-topup.service';
import { UserService } from './services/user.service';
import { UPLOAD_DIR } from './utils/multer';

export default class App {
  private readonly app: Express;
  private readonly securityGuard: SecurityGuard;
  private readonly limiterMiddleware: LimiterMiddleware;
  private readonly authMiddleware: AuthMiddleware;

  constructor() {
    this.app = express();
    const supabaseService = new SupabaseService();
    this.securityGuard = new SecurityGuard();
    this.limiterMiddleware = new LimiterMiddleware();
    this.authMiddleware = new AuthMiddleware(supabaseService);

    this.configure();
    this.routes(supabaseService);
    this.handleError();
  }

  private configure(): void {
    this.app.set('trust proxy', 1);
    this.app.disable('x-powered-by');

    this.app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'", 'https:'],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
          },
        },
        hsts: {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        },
        xXssProtection: true,
      }),
    );

    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin) return callback(null, true);
          const clean = origin.replace(/\/$/, '');
          if (appConfig.corsOrigins.includes(clean)) {
            return callback(null, true);
          }
          return callback(new Error('Origin not allowed by CORS.'));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      }),
    );

    this.app.use(json({ limit: '10kb' }));
    this.app.use(urlencoded({ extended: true, limit: '10kb' }));
    this.app.use('/api/uploads', express.static(UPLOAD_DIR));
  }

  private routes(supabaseService: SupabaseService): void {
    const mediaService = new MediaService();
    const authService = new AuthService(prisma, supabaseService);
    const userService = new UserService(prisma, supabaseService);
    const penginapanService = new PenginapanService(
      prisma,
      mediaService,
      supabaseService,
    );
    const balanceService = new BalanceService(prisma);
    const transaksiBalanceService = new TransaksiBalanceService(prisma);
    const transaksiTopupService = new TransaksiTopupService(prisma);
    const bookingService = new BookingService(prisma);
    const reviewService = new ReviewService(prisma);
    const cuponService = new CuponService(prisma);
    const reportService = new ReportService();

    const authRouter = new AuthRouter(
      new AuthController(authService),
      this.authMiddleware,
    );
    const userRouter = new UserRouter(
      new UserController(userService),
      this.authMiddleware,
      this.securityGuard,
    );
    const penginapanRouter = new PenginapanRouter(
      new PenginapanController(penginapanService),
      this.authMiddleware,
      this.securityGuard,
    );
    const balanceRouter = new BalanceRouter(
      new BalanceController(balanceService),
      this.authMiddleware,
    );
    const transaksiBalanceRouter = new TransaksiBalanceRouter(
      new TransaksiBalanceController(transaksiBalanceService),
      this.authMiddleware,
    );
    const transaksiTopupRouter = new TransaksiTopupRouter(
      new TransaksiTopupController(transaksiTopupService),
      this.authMiddleware,
    );
    const transaksiPenginapanRouter = new TransaksiPenginapanRouter(
      new TransaksiPenginapanController(bookingService),
      this.authMiddleware,
    );
    const reviewRouter = new ReviewRouter(
      new ReviewController(reviewService),
      this.authMiddleware,
    );
    const cuponRouter = new CuponRouter(
      new CuponController(cuponService),
      this.authMiddleware,
    );
    const reportRouter = new ReportRouter(
      new ReportController(reportService),
    );
    const mediaRouter = new MediaRouter(new MediaController(mediaService));

    this.app.use('/api', this.limiterMiddleware.apiLimiter);
    this.app.use('/api', this.securityGuard.handle);
    this.app.use('/api/auth', this.limiterMiddleware.authLimiter);
    this.app.use('/api/report', this.limiterMiddleware.reportLimiter);

    this.app.get('/api', (_req: Request, res: Response) => {
      res.status(200).json({ status: 'ok', service: 'Sleep API' });
    });

    this.app.use('/api/auth', authRouter.getRouter());
    this.app.use('/api/users', userRouter.getRouter());
    this.app.use('/api/penginapan', penginapanRouter.getRouter());
    this.app.use('/api/balances', balanceRouter.getRouter());
    this.app.use('/api/transaksi-balance', transaksiBalanceRouter.getRouter());
    this.app.use('/api/transaksi-topup', transaksiTopupRouter.getRouter());
    this.app.use(
      '/api/transaksi-penginapan',
      transaksiPenginapanRouter.getRouter(),
    );
    this.app.use('/api/reviews', reviewRouter.getRouter());
    this.app.use('/api/cupons', cuponRouter.getRouter());
    this.app.use('/api/report', reportRouter.getRouter());
    this.app.use('/api/media', mediaRouter.getRouter());
  }

  private handleError(): void {
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.includes('/api/')) {
        res.status(404).json({ message: 'Endpoint not found.' });
      } else {
        next();
      }
    });

    this.app.use(
      (err: Error, req: Request, res: Response, next: NextFunction) => {
        if (err.message === 'Origin not allowed by CORS.') {
          return res.status(403).json({ message: 'CORS origin not allowed.' });
        }
        if (req.path.includes('/api/')) {
          return res.status(500).json({ message: 'Internal server error.' });
        }
        return next();
      },
    );
  }

  public getApp(): Express {
    return this.app;
  }

  public start(): void {
    this.app.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`  ➜  [API] Local:   http://0.0.0.0:${PORT}/`);
    });
  }
}
