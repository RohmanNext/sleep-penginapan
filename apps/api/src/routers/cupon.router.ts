import { Router } from 'express';
import { CuponController } from '../controllers/cupon.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class CuponRouter {
  private readonly router: Router;
  private readonly cuponController: CuponController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    cuponController: CuponController,
    authMiddleware: AuthMiddleware,
  ) {
    this.cuponController = cuponController;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      '/',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin', 'superadmin'),
      (req, res) => this.cuponController.createCupon(req as AuthRequest, res),
    );
    this.router.get('/', (req, res) =>
      this.cuponController.getAllCupons(req, res),
    );
    this.router.get('/penginapan/:penginapanId', (req, res) =>
      this.cuponController.getCuponsByPenginapanId(req, res),
    );
    this.router.post('/validate', this.authMiddleware.verifyToken, (req, res) =>
      this.cuponController.validateCupon(req as AuthRequest, res),
    );
    this.router.get('/:id', (req, res) =>
      this.cuponController.getCuponById(req, res),
    );
    this.router.put(
      '/:id',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin', 'superadmin'),
      (req, res) => this.cuponController.updateCupon(req as AuthRequest, res),
    );
    this.router.delete(
      '/:id',
      this.authMiddleware.verifyToken,
      this.authMiddleware.requireRole('admin', 'superadmin'),
      (req, res) => this.cuponController.deleteCupon(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
