import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { SecurityGuard } from '../middleware/security.middleware';
import { upload } from '../utils/multer';

export class UserRouter {
  private readonly router: Router;
  private readonly userController: UserController;
  private readonly authMiddleware: AuthMiddleware;
  private readonly securityGuard: SecurityGuard;

  constructor(
    userController: UserController,
    authMiddleware: AuthMiddleware,
    securityGuard: SecurityGuard = new SecurityGuard(),
  ) {
    this.userController = userController;
    this.authMiddleware = authMiddleware;
    this.securityGuard = securityGuard;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get(
      '/',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin', 'superadmin'),
      (req, res) => this.userController.getUsers(req as AuthRequest, res),
    );
    this.router.get('/:id', this.authMiddleware.verifyToken, (req, res) =>
      this.userController.getUserById(req as AuthRequest, res),
    );
    this.router.put(
      '/:id',
      this.authMiddleware.verifyToken,
      upload.single('profileImage'),
      this.securityGuard.handle,
      (req, res) => this.userController.updateProfile(req as AuthRequest, res),
    );
    this.router.post(
      '/:id/save',
      this.authMiddleware.verifyToken,
      (req, res) =>
        this.userController.savePenginapan(req as AuthRequest, res),
    );
    this.router.post(
      '/:id/unsave',
      this.authMiddleware.verifyToken,
      (req, res) =>
        this.userController.unsavePenginapan(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
