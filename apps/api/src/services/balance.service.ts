import { BalanceRecord, DbClient } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export class BalanceService {
  private readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  public async getBalance(
    targetUserId: string,
    actorId: string,
    actorRole: string,
  ): Promise<BalanceRecord> {
    if (actorRole === 'superadmin') {
      throw new ServiceError(403, 'Superadmin cannot access user balances.');
    }

    if (targetUserId !== actorId) {
      throw new ServiceError(403, 'You can only access your own balance.');
    }

    const balance = await this.db.balance.findUnique({
      where: { userId: targetUserId },
    });

    if (!balance) {
      throw new ServiceError(404, 'Balance record not found.');
    }

    return balance;
  }

  public async updateBalance(): Promise<never> {
    throw new ServiceError(
      403,
      'Direct balance modification is disabled. Use top-up or withdrawal transactions.',
    );
  }
}
