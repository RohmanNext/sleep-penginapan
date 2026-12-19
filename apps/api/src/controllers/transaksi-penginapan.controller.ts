import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { BookingService } from '../services/booking.service';
import { HttpReply } from '../utils/http-reply';
import { isDatabaseConfigured } from '../prisma';

export class TransaksiPenginapanController {
  private readonly bookingService: BookingService;

  constructor(bookingService: BookingService) {
    this.bookingService = bookingService;
  }

  public async createTransaksiPenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const booking = await this.bookingService.createBooking(
        req.user.id,
        req.body,
      );
      return res.status(201).send({
        message: 'Booking completed successfully.',
        booking,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getTransaksiPenginapanByUserId(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transactions = await this.bookingService.getUserBookings(
        String(req.params.userId),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send(transactions);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getTrendingProvinsi(
    _req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      if (!isDatabaseConfigured()) {
        res.set('Cache-Control', 'no-store');
        return res.status(200).send([]);
      }
      const trending = await this.bookingService.getTrendingProvinces();
      res.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).send(trending);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
