import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { AuthMiddleware, AuthRequest } from '../middleware/auth.middleware';

export class ReviewRouter {
  private readonly router: Router;
  private readonly reviewController: ReviewController;
  private readonly authMiddleware: AuthMiddleware;

  constructor(
    reviewController: ReviewController,
    authMiddleware: AuthMiddleware,
  ) {
    this.reviewController = reviewController;
    this.authMiddleware = authMiddleware;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/', this.authMiddleware.verifyToken, (req, res) =>
      this.reviewController.createReview(req as AuthRequest, res),
    );
    this.router.get('/penginapan/:penginapanId', (req, res) =>
      this.reviewController.getReviewsByPenginapanId(req, res),
    );
    this.router.put('/:id', this.authMiddleware.verifyToken, (req, res) =>
      this.reviewController.updateReview(req as AuthRequest, res),
    );
    this.router.delete('/:id', this.authMiddleware.verifyToken, (req, res) =>
      this.reviewController.deleteReview(req as AuthRequest, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
