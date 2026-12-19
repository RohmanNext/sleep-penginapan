import { BookingRecord, DbClient } from '../types/db.types';
import { ServiceError } from '../utils/service-error';

export interface BookingInput {
  userId?: string;
  penginapanId?: string;
  kamarId?: string;
  cuponId?: string | null;
  checkIn?: string;
  checkOut?: string;
  jumlahDewasa?: number | string;
  jumlahAnak?: number | string;
  jumlahKamar?: number | string;
}

export interface TrendingProvince {
  provinsi: string;
  negara: string;
  count: number;
}

export class BookingService {
  private readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  public async createBooking(
    actorId: string,
    input: BookingInput,
  ): Promise<BookingRecord> {
    const userId = input.userId || actorId;
    if (userId !== actorId) {
      throw new ServiceError(403, 'You can only create bookings for yourself.');
    }

    if (
      !input.penginapanId ||
      !input.kamarId ||
      !input.checkIn ||
      !input.checkOut ||
      input.jumlahDewasa === undefined
    ) {
      throw new ServiceError(
        400,
        'Property ID, room ID, check-in, check-out, and adult guest count are required.',
      );
    }

    const roomsCount =
      input.jumlahKamar !== undefined ? Number(input.jumlahKamar) : 1;
    const adults = Number(input.jumlahDewasa);
    const children =
      input.jumlahAnak !== undefined ? Number(input.jumlahAnak) : 0;

    if (!Number.isInteger(roomsCount) || roomsCount < 1) {
      throw new ServiceError(400, 'Room count must be at least 1.');
    }
    if (!Number.isInteger(adults) || adults < 1) {
      throw new ServiceError(400, 'Adult guest count must be at least 1.');
    }
    if (!Number.isInteger(children) || children < 0) {
      throw new ServiceError(400, 'Child guest count cannot be negative.');
    }

    const inDate = new Date(input.checkIn);
    const outDate = new Date(input.checkOut);
    if (Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime())) {
      throw new ServiceError(400, 'Invalid check-in or check-out date.');
    }
    if (outDate.getTime() < inDate.getTime()) {
      throw new ServiceError(
        400,
        'Check-out date cannot be before check-in date.',
      );
    }

    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: { balance: true },
    });
    if (!user || !user.balance) {
      throw new ServiceError(404, 'User or balance record not found.');
    }

    const kamar = await this.db.kategoriKamar.findUnique({
      where: { id: input.kamarId },
    });
    if (!kamar) {
      throw new ServiceError(404, 'Room not found.');
    }
    if (kamar.penginapanId !== input.penginapanId) {
      throw new ServiceError(
        400,
        'Selected room does not belong to this property.',
      );
    }
    if (kamar.maxKamar <= 0) {
      throw new ServiceError(400, 'Selected room is sold out.');
    }
    if (roomsCount > kamar.maxKamar) {
      throw new ServiceError(
        400,
        `Requested rooms (${roomsCount}) exceed available capacity (${kamar.maxKamar}).`,
      );
    }

    const totalCapacity = (kamar.maxAdult + kamar.maxChild) * roomsCount;
    const totalGuests = adults + children;
    if (totalGuests > totalCapacity) {
      throw new ServiceError(
        400,
        'Total guests exceed the selected room capacity.',
      );
    }

    const timeDiff = outDate.getTime() - inDate.getTime();
    const stayDays = Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));

    const pricePerNight =
      Number(kamar.harga) * roomsCount +
      Number(kamar.hargaPerChild) * children;
    const rawTotal = pricePerNight * stayDays;

    let discount = 0;
    if (input.cuponId) {
      const cupon = await this.db.cupon.findUnique({
        where: { id: input.cuponId },
      });
      if (!cupon) {
        throw new ServiceError(404, 'Coupon not found.');
      }
      if (user.role === 'admin' || user.role === 'superadmin') {
        throw new ServiceError(
          400,
          'Admin and superadmin accounts cannot use coupons.',
        );
      }

      const usedCount = await this.db.transaksiPenginapan.count({
        where: { userId, cuponId: cupon.id },
      });
      if (usedCount > 0) {
        throw new ServiceError(
          400,
          'Coupon has already been used by this account.',
        );
      }
      if (cupon.penginapanId && cupon.penginapanId !== input.penginapanId) {
        throw new ServiceError(
          400,
          'Coupon is not valid for this property.',
        );
      }
      if (cupon.expiredAt && new Date(cupon.expiredAt) < new Date()) {
        throw new ServiceError(400, 'Coupon has expired.');
      }

      const safePercent = Math.min(100, Math.max(0, Number(cupon.discountPercent)));
      discount = (rawTotal * safePercent) / 100;
    }

    const taxAndFee = rawTotal * 0.1;
    const totalHarga = Math.max(0, rawTotal + taxAndFee - discount);

    return this.db.$transaction(async (tx) => {
      const overlapping = await tx.transaksiPenginapan.findMany({
        where: {
          kamarId: input.kamarId,
          checkIn: { lt: outDate },
          checkOut: { gt: inDate },
        },
      });
      const bookedRooms = overlapping.reduce(
        (sum, b) => sum + Number(b.jumlahKamar || 0),
        0,
      );
      if (bookedRooms + roomsCount > kamar.maxKamar) {
        const remaining = Math.max(0, kamar.maxKamar - bookedRooms);
        throw new ServiceError(
          409,
          `Only ${remaining} room(s) available for the selected dates.`,
        );
      }

      const currentBalance = await tx.balance.findUnique({ where: { userId } });
      if (!currentBalance || Number(currentBalance.saldo) < totalHarga) {
        throw new ServiceError(400, 'Insufficient balance.');
      }

      const booking = await tx.transaksiPenginapan.create({
        data: {
          userId,
          penginapanId: input.penginapanId!,
          kamarId: input.kamarId!,
          cuponId: input.cuponId || null,
          checkIn: inDate,
          checkOut: outDate,
          jumlahDewasa: adults,
          jumlahAnak: children,
          jumlahKamar: roomsCount,
          totalHarga,
        },
      });

      await tx.balance.update({
        where: { userId },
        data: {
          saldo: { decrement: totalHarga },
        },
      });

      return booking;
    });
  }

  public async getUserBookings(
    targetUserId: string,
    actorId: string,
    actorRole: string,
  ): Promise<BookingRecord[]> {
    if (targetUserId !== actorId && actorRole !== 'superadmin') {
      throw new ServiceError(403, 'You can only view your own bookings.');
    }

    return this.db.transaksiPenginapan.findMany({
      where: { userId: targetUserId },
      include: {
        penginapan: true,
        kamar: true,
        cupon: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async getTrendingProvinces(): Promise<TrendingProvince[]> {
    const transactions = await this.db.transaksiPenginapan.findMany({
      include: {
        penginapan: {
          select: {
            kategoriDestinasi: true,
          },
        },
      },
    });

    const provinceCount: Record<string, { count: number; negara: string }> = {};
    for (const t of transactions) {
      const dest = t.penginapan?.kategoriDestinasi;
      if (dest) {
        if (!provinceCount[dest.provinsi]) {
          provinceCount[dest.provinsi] = { count: 0, negara: dest.negara };
        }
        provinceCount[dest.provinsi].count += 1;
      }
    }

    return Object.entries(provinceCount)
      .map(([provinsi, data]) => ({
        provinsi,
        negara: data.negara,
        count: data.count,
      }))
      .sort((a, b) => b.count - a.count);
  }
}
