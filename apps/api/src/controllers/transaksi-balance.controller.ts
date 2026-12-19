import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { TransaksiBalanceService } from '../services/transaksi-balance.service';
import { HttpReply } from '../utils/http-reply';

export class TransaksiBalanceController {
  private readonly txService: TransaksiBalanceService;

  constructor(txService: TransaksiBalanceService) {
    this.txService = txService;
  }

  public async createTransaksiBalance(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transaction = await this.txService.topupBalance(
        req.body?.userId,
        req.user.id,
        req.body?.nominal,
        req.body?.metodePembayaran,
      );
      return res.status(201).send({
        message: 'Balance top-up transaction successful.',
        transaction,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async withdrawBalance(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transaction = await this.txService.withdrawBalance(
        req.body?.userId,
        req.user.id,
        req.body?.nominal,
        req.body?.metodePembayaran,
      );
      return res.status(201).send({
        message: 'Withdrawal successful.',
        transaction,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getTransaksiBalanceByUserId(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const transactions = await this.txService.getHistory(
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
