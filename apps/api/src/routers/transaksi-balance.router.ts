import { Router } from 'express';
import { TransaksiBalanceController } from '../controllers/transaksi-balance.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class TransaksiBalanceRouter {
  private readonly router: Router;
  private readonly controller: TransaksiBalanceController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    controller: TransaksiBalanceController,
    authMiddleware: AuthMiddleware,
  ) {
    this.controller = controller;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/', this.authMiddleware.verifyToken, (req, res) =>
      this.controller.createTransaksiBalance(req as AuthRequest, res),
    );
    this.router.post('/withdraw', this.authMiddleware.verifyToken, (req, res) =>
      this.controller.withdrawBalance(req as AuthRequest, res),
    );
    this.router.get(
      '/user/:userId',
      this.authMiddleware.verifyToken,
      (req, res) =>
        this.controller.getTransaksiBalanceByUserId(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
