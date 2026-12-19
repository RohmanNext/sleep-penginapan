import { Router } from 'express';
import { BalanceController } from '../controllers/balance.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class BalanceRouter {
  private readonly router: Router;
  private readonly balanceController: BalanceController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    balanceController: BalanceController,
    authMiddleware: AuthMiddleware,
  ) {
    this.balanceController = balanceController;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/:userId', this.authMiddleware.verifyToken, (req, res) =>
      this.balanceController.getBalanceByUserId(req as AuthRequest, res),
    );
    this.router.put('/:userId', this.authMiddleware.verifyToken, (req, res) =>
      this.balanceController.updateBalance(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
