import { Router } from 'express';
import { TransaksiTopupController } from '../controllers/transaksi-topup.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class TransaksiTopupRouter {
  private readonly router: Router;
  private readonly topupController: TransaksiTopupController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    topupController: TransaksiTopupController,
    authMiddleware: AuthMiddleware,
  ) {
    this.topupController = topupController;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/', this.authMiddleware.verifyToken, (req, res) =>
      this.topupController.createTransaksiTopup(req as AuthRequest, res),
    );
    this.router.get(
      '/user/:userId',
      this.authMiddleware.verifyToken,
      (req, res) =>
        this.topupController.getTransaksiTopupByUserId(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
