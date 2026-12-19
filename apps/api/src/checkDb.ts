import { DbClient } from './types/db.types';
import prisma from './prisma';

export class DbChecker {
  private readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  public async run(): Promise<void> {
    try {
      const users = await this.db.user.findMany();
      console.log(
        'Users:',
        users.map((u) => ({ id: u.id, email: u.email, role: u.role })),
      );
      const count = await this.db.penginapan.count();
      console.log('Penginapan count:', count);
      const allProps = await this.db.penginapan.findMany({
        select: { id: true, title: true },
      });
      console.log('All Penginapan:', allProps);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      await this.db.$disconnect();
    }
  }
}

if (require.main === module) {
  void new DbChecker(prisma).run();
}
