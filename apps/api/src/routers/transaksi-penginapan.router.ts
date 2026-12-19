import { Router } from 'express';
import { TransaksiPenginapanController } from '../controllers/transaksi-penginapan.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class TransaksiPenginapanRouter {
  private readonly router: Router;
  private readonly controller: TransaksiPenginapanController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    controller: TransaksiPenginapanController,
    authMiddleware: AuthMiddleware,
  ) {
    this.controller = controller;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/trending-provinsi', (req, res) =>
      this.controller.getTrendingProvinsi(req, res),
    );
    this.router.post('/', this.authMiddleware.verifyToken, (req, res) =>
      this.controller.createTransaksiPenginapan(req as AuthRequest, res),
    );
    this.router.get(
      '/user/:userId',
      this.authMiddleware.verifyToken,
      (req, res) =>
        this.controller.getTransaksiPenginapanByUserId(
          req as AuthRequest,
          res,
        ),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
