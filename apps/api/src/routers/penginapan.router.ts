import { Router } from 'express';
import { PenginapanController } from '../controllers/penginapan.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { SecurityGuard } from '../middleware/security.middleware';
import { upload } from '../utils/multer';

export class PenginapanRouter {
  private readonly router: Router;
  private readonly penginapanController: PenginapanController;
  private readonly authMiddleware: AuthMiddleware;
  private readonly securityGuard: SecurityGuard;

  constructor(
    penginapanController: PenginapanController,
    authMiddleware: AuthMiddleware,
    securityGuard: SecurityGuard = new SecurityGuard(),
  ) {
    this.penginapanController = penginapanController;
    this.authMiddleware = authMiddleware;
    this.securityGuard = securityGuard;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      '/',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin'),
      upload.array('images', 10),
      this.securityGuard.handle,
      (req, res) =>
        this.penginapanController.createPenginapan(req as AuthRequest, res),
    );
    this.router.get('/', (req, res) =>
      this.penginapanController.getAllPenginapan(req, res),
    );
    this.router.get('/categories', (req, res) =>
      this.penginapanController.getCategories(req, res),
    );
    this.router.get('/destinations', (req, res) =>
      this.penginapanController.getDestinations(req, res),
    );
    this.router.post(
      '/destinations',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin', 'superadmin'),
      (req, res) =>
        this.penginapanController.createDestination(req as AuthRequest, res),
    );
    this.router.get('/:id', (req, res) =>
      this.penginapanController.getPenginapanById(req, res),
    );
    this.router.put(
      '/:id',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin'),
      upload.array('images', 10),
      this.securityGuard.handle,
      (req, res) =>
        this.penginapanController.updatePenginapan(req as AuthRequest, res),
    );
    this.router.delete(
      '/:id',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin'),
      (req, res) =>
        this.penginapanController.deletePenginapan(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
