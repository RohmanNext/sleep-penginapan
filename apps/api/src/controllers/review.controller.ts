import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ReviewService } from '../services/review.service';
import { HttpReply } from '../utils/http-reply';

export class ReviewController {
  private readonly reviewService: ReviewService;

  constructor(reviewService: ReviewService) {
    this.reviewService = reviewService;
  }

  public async createReview(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const review = await this.reviewService.createReview(
        req.user.id,
        req.body?.userId,
        req.body?.penginapanId,
        req.body?.rating,
        req.body?.comment,
      );
      return res.status(201).send({
        message: 'Review created successfully.',
        review,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getReviewsByPenginapanId(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const reviews = await this.reviewService.getReviews(
        String(req.params.penginapanId),
      );
      return res.status(200).send(reviews);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async updateReview(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const review = await this.reviewService.updateReview(
        String(req.params.id),
        req.user.id,
        req.body?.rating,
        req.body?.comment,
      );
      return res.status(200).send({
        message: 'Review updated successfully.',
        review,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async deleteReview(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      await this.reviewService.deleteReview(
        String(req.params.id),
        req.user.id,
      );
      return res.status(200).send({ message: 'Review deleted successfully.' });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
