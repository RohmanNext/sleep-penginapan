import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class AuthRouter {
  private readonly router: Router;
  private readonly authController: AuthController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    authController: AuthController,
    authMiddleware: AuthMiddleware,
  ) {
    this.authController = authController;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/register', (req, res) =>
      this.authController.register(req, res),
    );
    this.router.post('/login', (req, res) =>
      this.authController.login(req, res),
    );
    this.router.post('/oauth', (req, res) =>
      this.authController.loginOAuth(req, res),
    );
    this.router.get('/keep-login', this.authMiddleware.verifyToken, (req, res) =>
      this.authController.keepLogin(req as AuthRequest, res),
    );
    this.router.get('/verify-email', (req, res) =>
      this.authController.verifyEmail(req, res),
    );
    this.router.post('/forgot-password', (req, res) =>
      this.authController.forgotPassword(req, res),
    );
    this.router.post('/reset-password', (req, res) =>
      this.authController.resetPassword(req, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
