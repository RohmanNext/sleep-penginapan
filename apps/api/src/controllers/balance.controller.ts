import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { BalanceService } from '../services/balance.service';
import { HttpReply } from '../utils/http-reply';

export class BalanceController {
  private readonly balanceService: BalanceService;

  constructor(balanceService: BalanceService) {
    this.balanceService = balanceService;
  }

  public async getBalanceByUserId(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const balance = await this.balanceService.getBalance(
        String(req.params.userId),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send(balance);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async updateBalance(
    _req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      await this.balanceService.updateBalance();
      return res.status(403).send({ message: 'Forbidden.' });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
