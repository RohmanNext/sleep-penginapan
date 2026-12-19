import { DbClient, TopupRecord } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export class TransaksiTopupService {
  private readonly db: DbClient;
  private readonly minAmount = 10_000;
  private readonly maxAmount = 12_000_000_000;

  private readonly allowedMethods = new Set<string>([
    'TOP UP',
    'BANK TRANSFER',
    'E-WALLET',
    'CREDIT CARD',
    'VIRTUAL ACCOUNT',
    'QRIS',
  ]);

  constructor(db: DbClient) {
    this.db = db;
  }

  private normalizeMethod(rawMethod: string | undefined): string {
    if (!rawMethod || !rawMethod.trim()) return 'TOP UP';
    const upper = rawMethod.trim().toUpperCase().slice(0, 40);
    return this.allowedMethods.has(upper) ? upper : 'TOP UP';
  }

  public async createTopup(
    targetUserId: string | undefined,
    actorId: string,
    rawNominal: unknown,
    paymentMethod?: string,
  ): Promise<TopupRecord> {
    const userId = targetUserId || actorId;
    if (userId !== actorId) {
      throw new ServiceError(403, 'You can only top up your own balance.');
    }

    const amount = Number(rawNominal);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ServiceError(400, 'A positive top-up amount is required.');
    }
    if (!Number.isInteger(amount)) {
      throw new ServiceError(400, 'Top-up amount must be a whole number.');
    }
    if (amount < this.minAmount) {
      throw new ServiceError(
        400,
        `Minimum top-up amount is Rp ${this.minAmount.toLocaleString('en-US')}.`,
      );
    }
    if (amount > this.maxAmount) {
      throw new ServiceError(
        400,
        `Maximum top-up amount is Rp ${this.maxAmount.toLocaleString('en-US')}.`,
      );
    }

    const userExists = await this.db.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      throw new ServiceError(404, 'User not found.');
    }

    return this.db.$transaction(async (tx) => {
      const topup = await tx.transaksiTopup.create({
        data: {
          userId,
          nominal: amount,
          metodePembayaran: this.normalizeMethod(paymentMethod),
          status: 'SUCCESS',
        },
      });

      await tx.balance.update({
        where: { userId },
        data: { saldo: { increment: amount } },
      });

      return topup;
    });
  }

  public async getHistory(
    targetUserId: string,
    actorId: string,
    actorRole: string,
  ): Promise<TopupRecord[]> {
    if (targetUserId !== actorId && actorRole !== 'superadmin') {
      throw new ServiceError(403, 'You can only view your own top-up history.');
    }

    return this.db.transaksiTopup.findMany({
      where: { userId: targetUserId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
