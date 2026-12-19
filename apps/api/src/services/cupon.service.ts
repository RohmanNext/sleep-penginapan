import { CouponRecord, DbClient, WhereFilter } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export interface CouponInput {
  penginapanId?: string | null;
  code?: string;
  discountPercent?: number | string;
  expiredAt?: string | null;
  link?: string | null;
}

export interface CouponValidation {
  valid: boolean;
  message: string;
  discountPercent: number;
  cuponId: string;
}

export class CuponService {
  private readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  public async createCupon(
    actorId: string,
    actorRole: string,
    input: CouponInput,
  ): Promise<CouponRecord> {
    if (!input.code?.trim() || input.discountPercent === undefined) {
      throw new ServiceError(400, 'Code and discountPercent are required.');
    }

    const percent = Number(input.discountPercent);
    if (!Number.isInteger(percent) || percent < 1 || percent > 100) {
      throw new ServiceError(
        400,
        'Discount percentage must be an integer between 1 and 100.',
      );
    }

    if (actorRole === 'superadmin') {
      if (input.penginapanId) {
        throw new ServiceError(
          400,
          'Superadmin coupons cannot be bound to a specific property.',
        );
      }
      const globalCount = await this.db.cupon.count({
        where: { penginapanId: null },
      });
      if (globalCount >= 3) {
        throw new ServiceError(
          400,
          'Maximum limit of 3 global coupons has been reached.',
        );
      }
    } else if (actorRole === 'admin') {
      if (!input.penginapanId) {
        throw new ServiceError(
          400,
          'Property selection is required for host coupons.',
        );
      }
      const property = await this.db.penginapan.findUnique({
        where: { id: input.penginapanId },
      });
      if (!property) {
        throw new ServiceError(404, 'Property not found.');
      }
      if (property.userId !== actorId) {
        throw new ServiceError(403, 'You do not own this property.');
      }
    } else {
      throw new ServiceError(403, 'Unauthorized.');
    }

    const normalizedCode = input.code.trim().toUpperCase();
    const existing = await this.db.cupon.findUnique({
      where: { code: normalizedCode },
    });
    if (existing) {
      throw new ServiceError(400, 'Coupon code already exists.');
    }

    return this.db.cupon.create({
      data: {
        penginapanId: input.penginapanId || null,
        code: normalizedCode,
        discountPercent: percent,
        expiredAt: input.expiredAt ? new Date(input.expiredAt) : null,
        link: input.link || null,
      },
    });
  }

  public async getPropertyCupons(propertyId: string): Promise<CouponRecord[]> {
    return this.db.cupon.findMany({
      where: { penginapanId: propertyId },
    });
  }

  public async validateCupon(
    code?: string,
    propertyId?: string,
    actorId?: string,
  ): Promise<CouponValidation> {
    if (!code?.trim() || !propertyId) {
      throw new ServiceError(400, 'Coupon code and property ID are required.');
    }

    const cupon = await this.db.cupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });
    if (!cupon) {
      throw new ServiceError(404, 'Coupon not found.', { valid: false });
    }

    if (cupon.penginapanId && cupon.penginapanId !== propertyId) {
      throw new ServiceError(400, 'Coupon is not valid for this property.', {
        valid: false,
      });
    }

    if (cupon.expiredAt && new Date(cupon.expiredAt) < new Date()) {
      throw new ServiceError(400, 'Coupon has expired.', { valid: false });
    }

    if (actorId) {
      const user = await this.db.user.findUnique({ where: { id: actorId } });
      if (user) {
        if (user.role === 'admin' || user.role === 'superadmin') {
          throw new ServiceError(
            400,
            'Admin and superadmin accounts cannot use coupons.',
            { valid: false },
          );
        }

        const usedTransaction = await this.db.transaksiPenginapan.findFirst({
          where: { userId: actorId, cuponId: cupon.id },
          include: { penginapan: { select: { title: true } } },
        });

        if (usedTransaction) {
          const usedAt =
            usedTransaction.penginapan?.title || 'another property';
          if (usedTransaction.penginapanId !== propertyId) {
            throw new ServiceError(
              400,
              `You cannot use this coupon code because it was already used at ${usedAt}.`,
              { valid: false, usedAt },
            );
          }
          throw new ServiceError(
            400,
            'Coupon has already been used by this account.',
            { valid: false },
          );
        }
      }
    }

    return {
      valid: true,
      message: 'Coupon is valid.',
      discountPercent: cupon.discountPercent,
      cuponId: cupon.id,
    };
  }

  public async getCupons(adminId?: string): Promise<CouponRecord[]> {
    const whereClause: WhereFilter = {};

    if (adminId) {
      const user = await this.db.user.findUnique({ where: { id: adminId } });
      if (user) {
        if (user.role === 'admin') {
          whereClause.penginapan = { userId: user.id };
        } else if (user.role === 'superadmin') {
          whereClause.penginapanId = null;
        }
      }
    }

    return this.db.cupon.findMany({
      where: whereClause,
      include: { penginapan: true },
    });
  }

  public async getCuponById(id: string): Promise<CouponRecord> {
    const cupon = await this.db.cupon.findUnique({
      where: { id },
      include: { penginapan: true },
    });
    if (!cupon) {
      throw new ServiceError(404, 'Coupon not found.');
    }
    return cupon;
  }

  public async updateCupon(
    id: string,
    actorId: string,
    actorRole: string,
    input: CouponInput,
  ): Promise<CouponRecord> {
    const existing = await this.db.cupon.findUnique({ where: { id } });
    if (!existing) {
      throw new ServiceError(404, 'Coupon not found.');
    }

    if (actorRole === 'superadmin') {
      if (input.penginapanId) {
        throw new ServiceError(
          400,
          'Superadmin coupons cannot be bound to a specific property.',
        );
      }
    } else if (actorRole === 'admin') {
      if (existing.penginapanId === null) {
        throw new ServiceError(403, 'Admins cannot modify global coupons.');
      }
      const currentProperty = await this.db.penginapan.findUnique({
        where: { id: existing.penginapanId },
      });
      if (!currentProperty || currentProperty.userId !== actorId) {
        throw new ServiceError(403, 'You do not own this property.');
      }
      if (input.penginapanId && input.penginapanId !== existing.penginapanId) {
        const targetProperty = await this.db.penginapan.findUnique({
          where: { id: input.penginapanId },
        });
        if (!targetProperty || targetProperty.userId !== actorId) {
          throw new ServiceError(403, 'You do not own the target property.');
        }
      }
    } else {
      throw new ServiceError(403, 'Unauthorized.');
    }

    let percent: number | undefined;
    if (input.discountPercent !== undefined) {
      percent = Number(input.discountPercent);
      if (!Number.isInteger(percent) || percent < 1 || percent > 100) {
        throw new ServiceError(
          400,
          'Discount percentage must be an integer between 1 and 100.',
        );
      }
    }

    return this.db.cupon.update({
      where: { id },
      data: {
        penginapanId:
          input.penginapanId !== undefined
            ? input.penginapanId || null
            : undefined,
        ...(input.code && { code: input.code.trim().toUpperCase() }),
        ...(percent !== undefined && { discountPercent: percent }),
        expiredAt: input.expiredAt ? new Date(input.expiredAt) : null,
        link: input.link !== undefined ? input.link || null : undefined,
      },
    });
  }

  public async deleteCupon(
    id: string,
    actorId: string,
    actorRole: string,
  ): Promise<void> {
    const existing = await this.db.cupon.findUnique({ where: { id } });
    if (!existing) {
      throw new ServiceError(404, 'Coupon not found.');
    }

    if (actorRole === 'superadmin') {
      if (existing.penginapanId !== null) {
        throw new ServiceError(
          403,
          'Superadmin can only delete global coupons.',
        );
      }
    } else if (actorRole === 'admin') {
      if (existing.penginapanId === null) {
        throw new ServiceError(403, 'Admins cannot delete global coupons.');
      }
      const property = await this.db.penginapan.findUnique({
        where: { id: existing.penginapanId },
      });
      if (!property || property.userId !== actorId) {
        throw new ServiceError(403, 'You do not own this property.');
      }
    } else {
      throw new ServiceError(403, 'Unauthorized.');
    }

    await this.db.cupon.delete({ where: { id } });
  }
}
