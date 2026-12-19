import { DbClient, ReviewRecord } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export class ReviewService {
  private readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  private async recalculateRating(propertyId: string): Promise<void> {
    const reviews = await this.db.review.findMany({
      where: { penginapanId: propertyId },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      await this.db.penginapan.update({
        where: { id: propertyId },
        data: { ratingRataRata: 0 },
      });
      return;
    }

    const total = reviews.reduce((sum, r) => sum + Number(r.rating), 0);
    const average = parseFloat((total / reviews.length).toFixed(2));

    await this.db.penginapan.update({
      where: { id: propertyId },
      data: { ratingRataRata: average },
    });
  }

  public async createReview(
    actorId: string,
    targetUserId: string | undefined,
    propertyId?: string,
    rawRating?: unknown,
    comment?: string,
  ): Promise<ReviewRecord> {
    const userId = targetUserId || actorId;
    if (userId !== actorId) {
      throw new ServiceError(403, 'You can only post reviews as yourself.');
    }

    const rating = Number(rawRating);
    if (!propertyId || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new ServiceError(
        400,
        'Property ID and rating between 1 and 5 are required.',
      );
    }

    const userExists = await this.db.user.findUnique({ where: { id: userId } });
    const propertyExists = await this.db.penginapan.findUnique({
      where: { id: propertyId },
    });
    if (!userExists || !propertyExists) {
      throw new ServiceError(404, 'User or property not found.');
    }

    const booking = await this.db.transaksiPenginapan.findFirst({
      where: { userId, penginapanId: propertyId },
    });
    if (!booking) {
      throw new ServiceError(
        403,
        'You can only review properties you have booked.',
      );
    }

    const created = await this.db.review.create({
      data: {
        userId,
        penginapanId: propertyId,
        rating,
        comment: comment?.trim() || null,
      },
    });

    await this.recalculateRating(propertyId);
    return created;
  }

  public async getReviews(propertyId: string): Promise<ReviewRecord[]> {
    return this.db.review.findMany({
      where: { penginapanId: propertyId },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async updateReview(
    reviewId: string,
    actorId: string,
    rawRating?: unknown,
    comment?: string,
  ): Promise<ReviewRecord> {
    const review = await this.db.review.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw new ServiceError(404, 'Review not found.');
    }
    if (review.userId !== actorId) {
      throw new ServiceError(403, 'You do not have permission to edit this review.');
    }

    const booking = await this.db.transaksiPenginapan.findFirst({
      where: { userId: actorId, penginapanId: review.penginapanId },
    });
    if (!booking) {
      throw new ServiceError(
        403,
        'You can only manage reviews for properties you have booked.',
      );
    }

    const updatedData: Record<string, unknown> = {};
    if (rawRating !== undefined) {
      const rating = Number(rawRating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        throw new ServiceError(400, 'Rating must be between 1 and 5.');
      }
      updatedData.rating = rating;
    }
    if (comment !== undefined) {
      updatedData.comment = comment.trim();
    }

    const updated = await this.db.review.update({
      where: { id: reviewId },
      data: updatedData,
    });

    await this.recalculateRating(review.penginapanId);
    return updated;
  }

  public async deleteReview(reviewId: string, actorId: string): Promise<void> {
    const review = await this.db.review.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw new ServiceError(404, 'Review not found.');
    }
    if (review.userId !== actorId) {
      throw new ServiceError(
        403,
        'You do not have permission to delete this review.',
      );
    }

    const booking = await this.db.transaksiPenginapan.findFirst({
      where: { userId: actorId, penginapanId: review.penginapanId },
    });
    if (!booking) {
      throw new ServiceError(
        403,
        'You can only manage reviews for properties you have booked.',
      );
    }

    await this.db.review.delete({ where: { id: reviewId } });
    await this.recalculateRating(review.penginapanId);
  }
}
