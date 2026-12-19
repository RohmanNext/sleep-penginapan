import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { TransaksiTopupService } from '../services/transaksi-topup.service';
import { HttpReply } from '../utils/http-reply';

export class TransaksiTopupController {
  private readonly topupService: TransaksiTopupService;

  constructor(topupService: TransaksiTopupService) {
    this.topupService = topupService;
  }

  public async createTransaksiTopup(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transaction = await this.topupService.createTopup(
        req.body?.userId,
        req.user.id,
        req.body?.nominal,
        req.body?.metodePembayaran,
      );
      return res.status(201).send({
        message: 'Top-up transaction successful.',
        transaction,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getTransaksiTopupByUserId(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transactions = await this.topupService.getHistory(
        String(req.params.userId),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send(transactions);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
