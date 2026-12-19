import { DbClient, TopupRecord } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export class TransaksiBalanceService {
  private readonly db: DbClient;
  private readonly minAmount = 10_000;
  private readonly maxAmount = 12_000_000_000;

  private readonly allowedMethods = new Set<string>([
    'TOP UP',
    'WITHDRAWAL',
    'BANK TRANSFER',
    'E-WALLET',
    'CREDIT CARD',
    'VIRTUAL ACCOUNT',
    'QRIS',
  ]);

  constructor(db: DbClient) {
    this.db = db;
  }

  private normalizeMethod(rawMethod: string | undefined, fallback: string): string {
    if (!rawMethod || !rawMethod.trim()) return fallback;
    const upper = rawMethod.trim().toUpperCase().slice(0, 40);
    if (this.allowedMethods.has(upper)) return upper;
    return fallback;
  }

  private validateAmount(rawNominal: unknown): number {
    const amount = Number(rawNominal);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ServiceError(400, 'A positive transaction amount is required.');
    }
    if (!Number.isInteger(amount)) {
      throw new ServiceError(400, 'Transaction amount must be a whole number.');
    }
    if (amount < this.minAmount) {
      throw new ServiceError(
        400,
        `Minimum amount is Rp ${this.minAmount.toLocaleString('en-US')}.`,
      );
    }
    if (amount > this.maxAmount) {
      throw new ServiceError(
        400,
        `Maximum amount is Rp ${this.maxAmount.toLocaleString('en-US')}.`,
      );
    }
    return amount;
  }

  public async topupBalance(
    targetUserId: string | undefined,
    actorId: string,
    rawNominal: unknown,
    paymentMethod?: string,
  ): Promise<TopupRecord> {
    const userId = targetUserId || actorId;
    if (userId !== actorId) {
      throw new ServiceError(403, 'You can only top up your own balance.');
    }

    const amount = this.validateAmount(rawNominal);
    const userExists = await this.db.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      throw new ServiceError(404, 'User not found.');
    }

    return this.db.$transaction(async (tx) => {
      const topup = await tx.transaksiTopup.create({
        data: {
          userId,
          nominal: amount,
          metodePembayaran: this.normalizeMethod(paymentMethod, 'TOP UP'),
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

  public async withdrawBalance(
    targetUserId: string | undefined,
    actorId: string,
    rawNominal: unknown,
    paymentMethod?: string,
  ): Promise<TopupRecord> {
    const userId = targetUserId || actorId;
    if (userId !== actorId) {
      throw new ServiceError(403, 'You can only withdraw your own balance.');
    }

    const amount = this.validateAmount(rawNominal);
    const userExists = await this.db.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      throw new ServiceError(404, 'User not found.');
    }

    return this.db.$transaction(async (tx) => {
      const balance = await tx.balance.findUnique({ where: { userId } });
      if (!balance) {
        throw new ServiceError(404, 'Balance record not found.');
      }

      if (Number(balance.saldo) < amount) {
        throw new ServiceError(
          400,
          'Insufficient balance for this withdrawal.',
        );
      }

      const withdraw = await tx.transaksiTopup.create({
        data: {
          userId,
          nominal: amount,
          metodePembayaran: this.normalizeMethod(paymentMethod, 'WITHDRAWAL'),
          status: 'WITHDRAW',
        },
      });

      await tx.balance.update({
        where: { userId },
        data: { saldo: { decrement: amount } },
      });

      return withdraw;
    });
  }

  public async getHistory(
    targetUserId: string,
    actorId: string,
    actorRole: string,
  ): Promise<TopupRecord[]> {
    if (targetUserId !== actorId && actorRole !== 'superadmin') {
      throw new ServiceError(
        403,
        'You can only view your own balance history.',
      );
    }

    return this.db.transaksiTopup.findMany({
      where: { userId: targetUserId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
