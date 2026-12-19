import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { DATABASE_URL } from './config';
import {
  BalanceRecord,
  BookingRecord,
  CategoryRecord,
  CouponRecord,
  DbClient,
  DestinationRecord,
  FacilityRecord,
  IncludeMap,
  OrderMap,
  PropertyRecord,
  ReviewRecord,
  RoomRecord,
  SelectMap,
  TopupRecord,
  UserRecord,
  WhereFilter,
} from './types/db.types';

import { hashPassword } from './utils/crypto';

const hashSeed = (password: string): string => hashPassword(password);

const uuid = (): string => crypto.randomUUID();

interface MemoryStore {
  users: UserRecord[];
  balances: BalanceRecord[];
  kategoriPenginapan: CategoryRecord[];
  kategoriDestinasi: DestinationRecord[];
  penginapan: PropertyRecord[];
  kategoriFasilitas: FacilityRecord[];
  kategoriKamar: RoomRecord[];
  reviews: ReviewRecord[];
  cupons: CouponRecord[];
  transaksiPenginapan: BookingRecord[];
  transaksiTopup: TopupRecord[];
}

function createStore(): MemoryStore {
  const now = new Date();
  const superadminId = uuid();
  const adminId = uuid();
  const userId = uuid();

  const users: UserRecord[] = [
    {
      id: superadminId,
      nama: 'Super Administrator',
      username: 'superadmin',
      email: 'superadmin@superadmin.com',
      password: hashSeed('superadmin123'),
      role: 'superadmin',
      address: 'Central District, Jakarta',
      tanggalLahir: new Date('1985-01-01'),
      profileImage: null,
      isVerified: true,
      token: null,
      verifyTokenExpiry: null,
      savedPenginapanIds: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: adminId,
      nama: 'Administrator',
      username: 'admin',
      email: 'admin@admin.com',
      password: hashSeed('admin123'),
      role: 'admin',
      address: 'Sleman Regency, Yogyakarta',
      tanggalLahir: new Date('1990-01-01'),
      profileImage: null,
      isVerified: true,
      token: null,
      verifyTokenExpiry: null,
      savedPenginapanIds: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: userId,
      nama: 'User',
      username: 'user',
      email: 'user@user.com',
      password: hashSeed('user123'),
      role: 'user',
      address: 'Sudirman Street 123, Jakarta',
      tanggalLahir: new Date('1995-05-15'),
      profileImage: null,
      isVerified: true,
      token: null,
      verifyTokenExpiry: null,
      savedPenginapanIds: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const balances: BalanceRecord[] = [
    { id: uuid(), userId: superadminId, saldo: 4000000, updatedAt: now },
    { id: uuid(), userId: adminId, saldo: 4000000, updatedAt: now },
    { id: uuid(), userId, saldo: 4000000, updatedAt: now },
  ];

  const kategoriNames = [
    'hotel',
    'villa',
    'apartement',
    'guest house',
    'kost',
    'resort',
    'cabin',
    'penginapan danau',
  ];
  const katMap: Record<string, CategoryRecord> = {};
  const kategoriPenginapan: CategoryRecord[] = kategoriNames.map((nama) => {
    const rec = { id: uuid(), nama };
    katMap[nama] = rec;
    return rec;
  });

  const destinasiSeed = [
    { negara: 'Indonesia', provinsi: 'Bali', daerah: 'Ubud' },
    { negara: 'Indonesia', provinsi: 'Bali', daerah: 'Seminyak' },
    { negara: 'Indonesia', provinsi: 'West Java', daerah: 'Bandung' },
    { negara: 'Indonesia', provinsi: 'West Java', daerah: 'Lembang' },
    { negara: 'Indonesia', provinsi: 'DKI Jakarta', daerah: 'South Jakarta' },
    { negara: 'Indonesia', provinsi: 'East Java', daerah: 'Malang' },
    { negara: 'Indonesia', provinsi: 'Yogyakarta', daerah: 'Sleman' },
    { negara: 'Indonesia', provinsi: 'North Sumatra', daerah: 'Lake Toba' },
    { negara: 'Indonesia', provinsi: 'West Nusa Tenggara', daerah: 'Lombok' },
    { negara: 'Indonesia', provinsi: 'Papua', daerah: 'Raja Ampat' },
    { negara: 'Japan', provinsi: 'Tokyo', daerah: 'Shinjuku' },
    { negara: 'Japan', provinsi: 'Tokyo', daerah: 'Shibuya' },
    { negara: 'Japan', provinsi: 'Kyoto', daerah: 'Kyoto' },
    { negara: 'Japan', provinsi: 'Osaka', daerah: 'Osaka' },
    { negara: 'Japan', provinsi: 'Hokkaido', daerah: 'Sapporo' },
    { negara: 'Japan', provinsi: 'Hokkaido', daerah: 'Niseko' },
    { negara: 'South Korea', provinsi: 'Seoul', daerah: 'Gangnam' },
    { negara: 'South Korea', provinsi: 'Seoul', daerah: 'Hongdae' },
    { negara: 'South Korea', provinsi: 'Busan', daerah: 'Haeundae' },
    { negara: 'South Korea', provinsi: 'Jeju', daerah: 'Jeju City' },
    { negara: 'South Korea', provinsi: 'Jeju', daerah: 'Seogwipo' },
    { negara: 'Thailand', provinsi: 'Bangkok', daerah: 'Bangkok' },
    { negara: 'Thailand', provinsi: 'Chiang Mai', daerah: 'Chiang Mai' },
    { negara: 'Thailand', provinsi: 'Phuket', daerah: 'Patong' },
    { negara: 'Thailand', provinsi: 'Phuket', daerah: 'Kata' },
  ];

  const kategoriDestinasi: DestinationRecord[] = destinasiSeed.map((d) => ({
    id: uuid(),
    ...d,
  }));

  const imgPrefix = (negara: string): string => {
    if (negara === 'South Korea') return 'korea_selatan';
    if (negara === 'Japan') return 'jepang';
    if (negara === 'Thailand') return 'thailand';
    return 'indonesia';
  };

  const penginapanSeed = [
    { title: 'Ubud Tropical Villa', dest: 0, kat: 'villa', desc: 'Luxury villa in the tropical forest of Ubud with an infinity pool and panoramic rice terrace views.', addr: 'Jl. Raya Ubud No. 12, Ubud, Bali', imgSet: 1 },
    { title: 'Seminyak Beach Resort', dest: 1, kat: 'resort', desc: 'Beachfront resort in Seminyak featuring direct beach access, private spa, and fine dining.', addr: 'Jl. Kayu Aya No. 88, Seminyak, Bali', imgSet: 2 },
    { title: 'Bandung Heritage Hotel', dest: 2, kat: 'hotel', desc: 'Historic boutique hotel in central Bandung blending classic heritage architecture with modern comfort.', addr: 'Jl. Asia Afrika No. 45, Bandung, West Java', imgSet: 4 },
    { title: 'Lembang Pine Cabin', dest: 3, kat: 'cabin', desc: 'Cozy mountain cabin in Lembang with crisp air, tea plantation views, and a warm fireplace.', addr: 'Jl. Raya Lembang No. 7, Lembang, West Java', imgSet: 4 },
    { title: 'South Jakarta Residence', dest: 4, kat: 'apartement', desc: 'Modern serviced apartment in the heart of South Jakarta near business and lifestyle hubs.', addr: 'Jl. Sudirman No. 100, South Jakarta', imgSet: 5 },
    { title: 'Malang Garden Guest House', dest: 5, kat: 'guest house', desc: 'Warm and welcoming guest house in Malang close to scenic highland trails and local culinary spots.', addr: 'Jl. Ijen No. 23, Malang, East Java', imgSet: 6 },
    { title: 'Sleman Heritage Hotel', dest: 6, kat: 'hotel', desc: 'Four-star hotel in Sleman offering convenient access to Prambanan Temple and Yogyakarta Royal Palace.', addr: 'Jl. Kaliurang KM 8, Sleman, Yogyakarta', imgSet: 7 },
    { title: 'Lake Toba Sanctuary', dest: 7, kat: 'penginapan danau', desc: 'Lakeside stay on Lake Toba with breathtaking views of the world-famous volcanic caldera lake.', addr: 'Jl. Danau Toba No. 5, Parapat, North Sumatra', imgSet: 8 },
    { title: 'Lombok Gili Villa', dest: 8, kat: 'villa', desc: 'Private villa in Lombok with quick access to the Gili Islands, snorkeling reefs, and white sands.', addr: 'Jl. Raya Senggigi No. 15, Lombok, NTB', imgSet: 9 },
    { title: 'Raja Ampat Lagoon Resort', dest: 9, kat: 'resort', desc: 'Overwater lagoon resort in Raja Ampat featuring world-class diving and untouched marine reefs.', addr: 'Jl. Waisai No. 3, Raja Ampat, Papua', imgSet: 10 },
    { title: 'Shinjuku Skyline Hotel', dest: 10, kat: 'hotel', desc: 'Contemporary city hotel in Shinjuku, Tokyo with skyline vistas and instant transit connections.', addr: '2-1 Shinjuku, Shinjuku-ku, Tokyo', imgSet: 1 },
    { title: 'Shibuya Crossing Loft', dest: 11, kat: 'apartement', desc: 'Stylish urban apartment steps away from the iconic Shibuya Crossing and nightlife.', addr: '1-1 Dogenzaka, Shibuya-ku, Tokyo', imgSet: 2 },
    { title: 'Kyoto Traditional Ryokan', dest: 12, kat: 'guest house', desc: 'Authentic ryokan in Kyoto offering tatami rooms, private onsen baths, and seasonal kaiseki.', addr: '12 Gion-machi, Higashiyama-ku, Kyoto', imgSet: 3 },
    { title: 'Osaka Dotonbori Hotel', dest: 13, kat: 'hotel', desc: 'Central Osaka hotel moments from Dotonbori canal dining and entertainment districts.', addr: '1-7 Dotonbori, Chuo-ku, Osaka', imgSet: 4 },
    { title: 'Sapporo Snow Cabin', dest: 14, kat: 'cabin', desc: 'Warm timber cabin in Sapporo, Hokkaido ideal for winter ski escapes and snow festivals.', addr: '5-1 Odori, Chuo-ku, Sapporo, Hokkaido', imgSet: 5 },
    { title: 'Niseko Powder Resort', dest: 15, kat: 'resort', desc: 'Premium ski-in ski-out resort in Niseko surrounded by deep alpine powder snow.', addr: 'Niseko-cho, Abuta-gun, Hokkaido', imgSet: 6 },
    { title: 'Gangnam Luxury Hotel', dest: 16, kat: 'hotel', desc: 'Upscale hotel in Gangnam, Seoul near designer boutiques and Michelin-starred restaurants.', addr: '123 Teheran-ro, Gangnam-gu, Seoul', imgSet: 1 },
    { title: 'Hongdae Creative Stay', dest: 17, kat: 'kost', desc: 'Modern boutique residence in Hongdae surrounded by indie music venues and street galleries.', addr: '45 Hongik-ro, Mapo-gu, Seoul', imgSet: 2 },
    { title: 'Haeundae Ocean Resort', dest: 18, kat: 'resort', desc: 'Seaside resort overlooking Haeundae Beach in Busan with panoramic oceanfront suites.', addr: '264 Haeundaehaebyeon-ro, Haeundae-gu, Busan', imgSet: 3 },
    { title: 'Jeju Hallasan Villa', dest: 19, kat: 'villa', desc: 'Modern sanctuary in Jeju City framed by Mount Hallasan and volcanic coastline views.', addr: '12 Nohyeong-dong, Jeju-si, Jeju', imgSet: 4 },
    { title: 'Seogwipo Cliff Guest House', dest: 20, kat: 'guest house', desc: 'Charming stay in Seogwipo, Jeju minutes from Cheonjiyeon Waterfall and Jusangjeolli Cliffs.', addr: '88 Seogwipo-si, Jeju', imgSet: 5 },
    { title: 'Bangkok Sukhumvit Hotel', dest: 21, kat: 'hotel', desc: 'Five-star hotel in Sukhumvit, Bangkok featuring a rooftop pool and direct BTS Skytrain access.', addr: '88 Sukhumvit Rd, Khlong Toei, Bangkok', imgSet: 1 },
    { title: 'Chiang Mai Forest Resort', dest: 22, kat: 'resort', desc: 'Serene nature resort in Chiang Mai nestled in lush hills near ancient Doi Suthep.', addr: '15 Nimman Rd, Suthep, Chiang Mai', imgSet: 2 },
    { title: 'Patong Cliff Villa', dest: 23, kat: 'villa', desc: 'Private pool villa in Patong, Phuket with sweeping Andaman Sea sunset views.', addr: '22 Patong Beach Rd, Kathu, Phuket', imgSet: 3 },
    { title: 'Kata Beach Cabin', dest: 24, kat: 'cabin', desc: 'Peaceful coastal cabin near Kata Beach with coral reef snorkeling and tranquil sunsets.', addr: '5 Kata Rd, Karon, Phuket', imgSet: 4 },
  ];

  const facilities = [
    'wifi',
    'swimming pool',
    'gym',
    'restaurant',
    'free parking',
    'ac',
    'breakfast',
    'laundry',
    'rooftop',
    'coworking space',
  ];

  const penginapan: PropertyRecord[] = [];
  const kategoriFasilitas: FacilityRecord[] = [];
  const kategoriKamar: RoomRecord[] = [];

  for (let i = 0; i < penginapanSeed.length; i++) {
    const pd = penginapanSeed[i];
    const dest = kategoriDestinasi[pd.dest];
    const category = katMap[pd.kat];
    const prefix = imgPrefix(dest.negara);
    const setNum = pd.imgSet;

    const images = [
      `/images/${prefix}_${setNum}_1.jpg`,
      `/images/${prefix}_${setNum}_2.jpg`,
      `/images/${prefix}_${setNum}_3.jpg`,
      `/images/${prefix}_${setNum}_4.jpg`,
    ];

    const pId = uuid();
    penginapan.push({
      id: pId,
      userId: adminId,
      title: pd.title,
      kategoriPenginapanId: category.id,
      kategoriDestinasiId: dest.id,
      address: pd.addr,
      description: pd.desc,
      umurPenginapan: 5 + (i % 10),
      rules:
        'Check-in starts at 14:00. Check-out is by 12:00. No smoking indoors. Pets are not allowed without prior approval.',
      faq: 'Breakfast is served daily from 07:00 to 10:00. Complimentary on-site parking is available for all guests.',
      image: images,
      ratingRataRata: 4.5 + (i % 5) * 0.1,
      createdAt: now,
      updatedAt: now,
    });

    const hasChild = i % 2 === 0;
    kategoriKamar.push({
      id: uuid(),
      penginapanId: pId,
      maxKasur: 1 + (i % 3),
      maxAdult: 2 + (i % 4),
      maxChild: hasChild ? 1 + (i % 2) : 0,
      maxKamar: 3 + (i % 4),
      harga: 300000 + i * 15000,
      hargaPerChild: hasChild ? 75000 + i * 5000 : 0,
    });

    for (let j = 0; j < 3; j++) {
      kategoriFasilitas.push({
        id: uuid(),
        penginapanId: pId,
        nama: facilities[(i + j) % facilities.length],
      });
    }
  }

  const cupons: CouponRecord[] = [
    { id: uuid(), penginapanId: null, code: 'HEMAT10', discountPercent: 10, link: null, expiredAt: new Date(Date.now() + 90 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: null, code: 'HEMAT20', discountPercent: 20, link: null, expiredAt: new Date(Date.now() + 90 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: null, code: 'HEMAT30', discountPercent: 30, link: null, expiredAt: new Date(Date.now() + 90 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[2].id, code: 'BANDUNG15', discountPercent: 15, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[5].id, code: 'MALANG20', discountPercent: 20, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[8].id, code: 'LOMBOK10', discountPercent: 10, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[11].id, code: 'SHIBUYA25', discountPercent: 25, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[16].id, code: 'GANGNAM20', discountPercent: 20, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
    { id: uuid(), penginapanId: penginapan[21].id, code: 'BANGKOK15', discountPercent: 15, link: null, expiredAt: new Date(Date.now() + 60 * 86400000), createdAt: now },
  ];

  const targetPenginapan = penginapan[0];
  const targetKamar = kategoriKamar.find(
    (k) => k.penginapanId === targetPenginapan.id,
  )!;
  const transaksiPenginapan: BookingRecord[] = [];
  for (let i = 0; i < 8; i++) {
    transaksiPenginapan.push({
      id: uuid(),
      userId,
      penginapanId: targetPenginapan.id,
      kamarId: targetKamar.id,
      cuponId: null,
      checkIn: now,
      checkOut: new Date(Date.now() + 3 * 86400000),
      jumlahDewasa: 2,
      jumlahAnak: 0,
      jumlahKamar: 1,
      totalHarga: Number(targetKamar.harga) * 3,
      createdAt: now,
    });
  }

  const reviews: ReviewRecord[] = [
    {
      id: uuid(),
      userId,
      penginapanId: targetPenginapan.id,
      rating: 5,
      comment:
        'Spotless villa with a comfortable infinity pool and unforgettable Ubud rice terrace views.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    users,
    balances,
    kategoriPenginapan,
    kategoriDestinasi,
    penginapan,
    kategoriFasilitas,
    kategoriKamar,
    reviews,
    cupons,
    transaksiPenginapan,
    transaksiTopup: [],
  };
}

const globalForPrisma = globalThis as unknown as {
  __penginapanMockStore?: MemoryStore;
  __realPrisma?: PrismaClient;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function applySelect<T extends object>(
  obj: T,
  select?: SelectMap,
): Partial<T> {
  if (!select) return { ...obj };
  const record = obj as unknown as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(select)) {
    if (select[key]) {
      result[key] = record[key];
    }
  }
  return result as Partial<T>;
}

export class MockPrisma implements DbClient {
  private readonly store: MemoryStore;

  constructor() {
    if (!globalForPrisma.__penginapanMockStore) {
      globalForPrisma.__penginapanMockStore = createStore();
    }
    this.store = globalForPrisma.__penginapanMockStore;
  }

  private matchesWhere(item: object, where?: WhereFilter): boolean {
    if (!where) return true;
    const record = item as Record<string, unknown>;

    for (const [key, val] of Object.entries(where)) {
      if (val === undefined) continue;

      if (key === 'OR' && Array.isArray(val)) {
        const matched = val.some(
          (sub) => isRecord(sub) && this.matchesWhere(item, sub),
        );
        if (!matched) return false;
        continue;
      }

      if (isRecord(val) && !(val instanceof Date)) {
        if ('contains' in val) {
          const str = String(record[key] ?? '');
          const target = String(val.contains ?? '');
          if (val.mode === 'insensitive') {
            if (!str.toLowerCase().includes(target.toLowerCase())) return false;
          } else if (!str.includes(target)) {
            return false;
          }
          continue;
        }
        if ('in' in val && Array.isArray(val.in)) {
          if (!val.in.includes(record[key])) return false;
          continue;
        }
        if ('lt' in val || 'lte' in val || 'gt' in val || 'gte' in val) {
          const left =
            record[key] instanceof Date
              ? (record[key] as Date).getTime()
              : Number(record[key]);
          const toComparable = (v: unknown): number =>
            v instanceof Date ? v.getTime() : Number(v);
          if ('lt' in val && val.lt !== undefined && !(left < toComparable(val.lt))) return false;
          if ('lte' in val && val.lte !== undefined && !(left <= toComparable(val.lte))) return false;
          if ('gt' in val && val.gt !== undefined && !(left > toComparable(val.gt))) return false;
          if ('gte' in val && val.gte !== undefined && !(left >= toComparable(val.gte))) return false;
          continue;
        }
        if (key === 'penginapan') {
          const p = this.store.penginapan.find(
            (pg) => pg.id === record.penginapanId,
          );
          if (!p || !this.matchesWhere(p, val)) return false;
          continue;
        }
      }

      if (record[key] !== val) return false;
    }

    return true;
  }

  private hydrateProperty(
    p: PropertyRecord,
    include?: IncludeMap,
  ): PropertyRecord {
    const res: PropertyRecord = { ...p };
    if (!include) return res;

    if (include.kategoriPenginapan) {
      res.kategoriPenginapan =
        this.store.kategoriPenginapan.find(
          (k) => k.id === p.kategoriPenginapanId,
        ) || null;
    }
    if (include.kategoriDestinasi) {
      res.kategoriDestinasi =
        this.store.kategoriDestinasi.find(
          (d) => d.id === p.kategoriDestinasiId,
        ) || null;
    }
    if (include.kategoriFasilitas) {
      res.kategoriFasilitas = this.store.kategoriFasilitas.filter(
        (f) => f.penginapanId === p.id,
      );
    }
    if (include.kategoriKamar) {
      res.kategoriKamar = this.store.kategoriKamar.filter(
        (k) => k.penginapanId === p.id,
      );
    }
    if (include.cupons) {
      res.cupons = this.store.cupons.filter((c) => c.penginapanId === p.id);
    }
    if (include.reviews) {
      const revs = this.store.reviews.filter((r) => r.penginapanId === p.id);
      if (isRecord(include.reviews) && isRecord(include.reviews.include)) {
        const userInc = include.reviews.include.user;
        const userSelect = isRecord(userInc)
          ? (userInc.select as SelectMap | undefined)
          : undefined;
        res.reviews = revs.map((r) => {
          const u = this.store.users.find((usr) => usr.id === r.userId);
          return {
            ...r,
            user: u ? applySelect(u, userSelect) : null,
          };
        });
      } else {
        res.reviews = revs;
      }
    }
    return res;
  }

  private hydrateUser(
    u: UserRecord,
    include?: IncludeMap,
    select?: SelectMap,
  ): UserRecord {
    if (select) return applySelect(u, select) as UserRecord;
    const res: UserRecord = { ...u };
    if (!include) return res;

    if (include.balance) {
      res.balance =
        this.store.balances.find((b) => b.userId === u.id) || null;
    }
    if (include.reviews) {
      res.reviews = this.store.reviews.filter((r) => r.userId === u.id);
    }
    if (include.savedPenginapan) {
      const savedIds = u.savedPenginapanIds || [];
      res.savedPenginapan = this.store.penginapan
        .filter((p) => savedIds.includes(p.id))
        .map((p) =>
          this.hydrateProperty(p, {
            kategoriPenginapan: true,
            kategoriDestinasi: true,
            kategoriKamar: true,
            kategoriFasilitas: true,
          }),
        );
    }
    return res;
  }

  public user = {
    findFirst: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<UserRecord | null> => {
      const u = this.store.users.find((x) =>
        this.matchesWhere(x, args?.where),
      );
      return u ? this.hydrateUser(u, args?.include, args?.select) : null;
    },
    findUnique: async (args: {
      where: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<UserRecord | null> => {
      const u = this.store.users.find((x) => this.matchesWhere(x, args.where));
      return u ? this.hydrateUser(u, args.include, args.select) : null;
    },
    findMany: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<Partial<UserRecord>[]> => {
      return this.store.users
        .filter((x) => this.matchesWhere(x, args?.where))
        .map((u) => this.hydrateUser(u, args?.include, args?.select));
    },
    create: async (args: {
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<UserRecord> => {
      const now = new Date();
      const d = args.data;
      const newUser: UserRecord = {
        id: uuid(),
        nama: String(d.nama),
        username: String(d.username),
        email: String(d.email),
        password: String(d.password),
        role: d.role ? String(d.role) : 'user',
        address: d.address ? String(d.address) : null,
        tanggalLahir:
          d.tanggalLahir instanceof Date ? d.tanggalLahir : null,
        profileImage: d.profileImage ? String(d.profileImage) : null,
        isVerified: Boolean(d.isVerified ?? true),
        token: d.token ? String(d.token) : null,
        verifyTokenExpiry:
          d.verifyTokenExpiry instanceof Date ? d.verifyTokenExpiry : null,
        savedPenginapanIds: [],
        createdAt: now,
        updatedAt: now,
      };
      this.store.users.push(newUser);
      if (isRecord(d.balance) && isRecord(d.balance.create)) {
        this.store.balances.push({
          id: uuid(),
          userId: newUser.id,
          saldo: Number(d.balance.create.saldo ?? 0),
          updatedAt: now,
        });
      }
      return this.hydrateUser(newUser, args.include);
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<UserRecord> => {
      const u = this.store.users.find((x) => this.matchesWhere(x, args.where));
      if (!u) throw new Error('User not found');

      const saved = args.data.savedPenginapan;
      if (isRecord(saved)) {
        if (!u.savedPenginapanIds) u.savedPenginapanIds = [];
        if (isRecord(saved.connect) && typeof saved.connect.id === 'string') {
          if (!u.savedPenginapanIds.includes(saved.connect.id)) {
            u.savedPenginapanIds.push(saved.connect.id);
          }
        }
        if (
          isRecord(saved.disconnect) &&
          typeof saved.disconnect.id === 'string'
        ) {
          const disconnectId = saved.disconnect.id;
          u.savedPenginapanIds = u.savedPenginapanIds.filter(
            (id) => id !== disconnectId,
          );
        }
      }

      const target = u as unknown as Record<string, unknown>;
      for (const [k, v] of Object.entries(args.data)) {
        if (k === 'savedPenginapan' || v === undefined) continue;
        target[k] = v;
      }
      u.updatedAt = new Date();
      return this.hydrateUser(u, args.include);
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.users.length;
      this.store.users = [];
      return { count };
    },
  };

  public balance = {
    findUnique: async (args: {
      where: WhereFilter;
    }): Promise<BalanceRecord | null> => {
      return (
        this.store.balances.find((b) => this.matchesWhere(b, args.where)) ||
        null
      );
    },
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<BalanceRecord> => {
      const rec: BalanceRecord = {
        id: uuid(),
        userId: String(args.data.userId),
        saldo: Number(args.data.saldo ?? 0),
        updatedAt: new Date(),
      };
      this.store.balances.push(rec);
      return { ...rec };
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<BalanceRecord> => {
      const b = this.store.balances.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!b) throw new Error('Balance not found');
      const saldoInput = args.data.saldo;
      if (typeof saldoInput === 'number') {
        b.saldo = saldoInput;
      } else if (isRecord(saldoInput)) {
        const current = Number(b.saldo);
        if (saldoInput.increment !== undefined) {
          b.saldo = current + Number(saldoInput.increment);
        }
        if (saldoInput.decrement !== undefined) {
          b.saldo = current - Number(saldoInput.decrement);
        }
      }
      b.updatedAt = new Date();
      return { ...b };
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.balances.length;
      this.store.balances = [];
      return { count };
    },
  };

  public kategoriPenginapan = {
    findMany: async (): Promise<CategoryRecord[]> =>
      this.store.kategoriPenginapan.map((k) => ({ ...k })),
    create: async (args: {
      data: { nama: string };
    }): Promise<CategoryRecord> => {
      const rec = { id: uuid(), nama: args.data.nama };
      this.store.kategoriPenginapan.push(rec);
      return { ...rec };
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.kategoriPenginapan.length;
      this.store.kategoriPenginapan = [];
      return { count };
    },
  };

  public kategoriDestinasi = {
    findMany: async (): Promise<DestinationRecord[]> =>
      this.store.kategoriDestinasi.map((d) => ({ ...d })),
    findFirst: async (args: {
      where: WhereFilter;
    }): Promise<DestinationRecord | null> =>
      this.store.kategoriDestinasi.find((d) =>
        this.matchesWhere(d, args.where),
      ) || null,
    create: async (args: {
      data: { negara: string; provinsi: string; daerah: string };
    }): Promise<DestinationRecord> => {
      const rec: DestinationRecord = { id: uuid(), ...args.data };
      this.store.kategoriDestinasi.push(rec);
      return { ...rec };
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.kategoriDestinasi.length;
      this.store.kategoriDestinasi = [];
      return { count };
    },
  };

  public kategoriFasilitas = {
    create: async (args: {
      data: { penginapanId: string; nama: string };
    }): Promise<FacilityRecord> => {
      const rec: FacilityRecord = { id: uuid(), ...args.data };
      this.store.kategoriFasilitas.push(rec);
      return { ...rec };
    },
    deleteMany: async (args?: {
      where?: WhereFilter;
    }): Promise<{ count: number }> => {
      const before = this.store.kategoriFasilitas.length;
      this.store.kategoriFasilitas = args?.where
        ? this.store.kategoriFasilitas.filter(
            (f) => !this.matchesWhere(f, args.where),
          )
        : [];
      return { count: before - this.store.kategoriFasilitas.length };
    },
  };

  public kategoriKamar = {
    findUnique: async (args: {
      where: WhereFilter;
    }): Promise<RoomRecord | null> =>
      this.store.kategoriKamar.find((k) => this.matchesWhere(k, args.where)) ||
      null,
    findFirst: async (args: {
      where: WhereFilter;
    }): Promise<RoomRecord | null> =>
      this.store.kategoriKamar.find((k) => this.matchesWhere(k, args.where)) ||
      null,
    findMany: async (args?: {
      where?: WhereFilter;
      select?: SelectMap;
    }): Promise<Partial<RoomRecord>[]> =>
      this.store.kategoriKamar
        .filter((k) => this.matchesWhere(k, args?.where))
        .map((k) => (args?.select ? applySelect(k, args.select) : { ...k })),
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<RoomRecord> => {
      const d = args.data;
      const rec: RoomRecord = {
        id: uuid(),
        penginapanId: String(d.penginapanId),
        maxKasur: Number(d.maxKasur),
        maxAdult: Number(d.maxAdult),
        maxChild: Number(d.maxChild),
        maxKamar: Number(d.maxKamar ?? 1),
        harga: Number(d.harga),
        hargaPerChild: Number(d.hargaPerChild ?? 0),
      };
      this.store.kategoriKamar.push(rec);
      return { ...rec };
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<RoomRecord> => {
      const k = this.store.kategoriKamar.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!k) throw new Error('Room not found.');
      const d = args.data;
      if (d.maxKasur !== undefined) k.maxKasur = Number(d.maxKasur);
      if (d.maxAdult !== undefined) k.maxAdult = Number(d.maxAdult);
      if (d.maxChild !== undefined) k.maxChild = Number(d.maxChild);
      if (d.maxKamar !== undefined) k.maxKamar = Number(d.maxKamar);
      if (d.harga !== undefined) k.harga = Number(d.harga);
      if (d.hargaPerChild !== undefined) k.hargaPerChild = Number(d.hargaPerChild);
      return { ...k };
    },
    deleteMany: async (args?: {
      where?: WhereFilter;
    }): Promise<{ count: number }> => {
      const before = this.store.kategoriKamar.length;
      this.store.kategoriKamar = args?.where
        ? this.store.kategoriKamar.filter(
            (k) => !this.matchesWhere(k, args.where),
          )
        : [];
      return { count: before - this.store.kategoriKamar.length };
    },
  };

  public penginapan = {
    count: async (args?: { where?: WhereFilter }): Promise<number> =>
      this.store.penginapan.filter((p) =>
        this.matchesWhere(p, args?.where),
      ).length,
    findMany: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
      skip?: number;
      take?: number;
    }): Promise<PropertyRecord[]> => {
      let list = this.store.penginapan.filter((p) =>
        this.matchesWhere(p, args?.where),
      );
      if (typeof args?.skip === 'number' && args.skip > 0) {
        list = list.slice(args.skip);
      }
      if (typeof args?.take === 'number' && args.take >= 0) {
        list = list.slice(0, args.take);
      }
      return list.map((p) =>
        args?.select
          ? (applySelect(p, args.select) as PropertyRecord)
          : this.hydrateProperty(p, args?.include),
      );
    },
    findUnique: async (args: {
      where: WhereFilter;
      include?: IncludeMap;
    }): Promise<PropertyRecord | null> => {
      const p = this.store.penginapan.find((x) =>
        this.matchesWhere(x, args.where),
      );
      return p ? this.hydrateProperty(p, args.include) : null;
    },
    create: async (args: {
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<PropertyRecord> => {
      const now = new Date();
      const d = args.data;
      const newP: PropertyRecord = {
        id: uuid(),
        userId: d.userId ? String(d.userId) : null,
        title: String(d.title),
        kategoriPenginapanId: String(d.kategoriPenginapanId),
        kategoriDestinasiId: String(d.kategoriDestinasiId),
        address: String(d.address),
        description: d.description ? String(d.description) : null,
        umurPenginapan:
          d.umurPenginapan !== null && d.umurPenginapan !== undefined
            ? Number(d.umurPenginapan)
            : null,
        rules: d.rules ? String(d.rules) : null,
        faq: d.faq ? String(d.faq) : null,
        image: Array.isArray(d.image) ? d.image.map(String) : [],
        ratingRataRata: Number(d.ratingRataRata ?? 0),
        createdAt: now,
        updatedAt: now,
      };
      this.store.penginapan.push(newP);

      if (
        isRecord(d.kategoriFasilitas) &&
        Array.isArray(d.kategoriFasilitas.create)
      ) {
        for (const f of d.kategoriFasilitas.create) {
          if (isRecord(f)) {
            this.store.kategoriFasilitas.push({
              id: uuid(),
              penginapanId: newP.id,
              nama: String(f.nama),
            });
          }
        }
      }

      if (isRecord(d.kategoriKamar) && Array.isArray(d.kategoriKamar.create)) {
        for (const k of d.kategoriKamar.create) {
          if (isRecord(k)) {
            this.store.kategoriKamar.push({
              id: uuid(),
              penginapanId: newP.id,
              maxKasur: Number(k.maxKasur),
              maxAdult: Number(k.maxAdult),
              maxChild: Number(k.maxChild),
              maxKamar: Number(k.maxKamar ?? 1),
              harga: Number(k.harga),
              hargaPerChild: Number(k.hargaPerChild ?? 0),
            });
          }
        }
      }

      return this.hydrateProperty(newP, args.include);
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<PropertyRecord> => {
      const p = this.store.penginapan.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!p) throw new Error('Property not found');

      const target = p as unknown as Record<string, unknown>;
      for (const [k, v] of Object.entries(args.data)) {
        if (
          k === 'kategoriFasilitas' ||
          k === 'kategoriKamar' ||
          v === undefined
        ) {
          continue;
        }
        target[k] = v;
      }

      const d = args.data;
      if (
        isRecord(d.kategoriFasilitas) &&
        Array.isArray(d.kategoriFasilitas.create)
      ) {
        for (const f of d.kategoriFasilitas.create) {
          if (isRecord(f)) {
            this.store.kategoriFasilitas.push({
              id: uuid(),
              penginapanId: p.id,
              nama: String(f.nama),
            });
          }
        }
      }

      if (isRecord(d.kategoriKamar) && Array.isArray(d.kategoriKamar.create)) {
        for (const k of d.kategoriKamar.create) {
          if (isRecord(k)) {
            this.store.kategoriKamar.push({
              id: uuid(),
              penginapanId: p.id,
              maxKasur: Number(k.maxKasur),
              maxAdult: Number(k.maxAdult),
              maxChild: Number(k.maxChild),
              maxKamar: Number(k.maxKamar ?? 1),
              harga: Number(k.harga),
              hargaPerChild: Number(k.hargaPerChild ?? 0),
            });
          }
        }
      }

      p.updatedAt = new Date();
      return this.hydrateProperty(p, args.include);
    },
    delete: async (args: {
      where: WhereFilter;
    }): Promise<PropertyRecord> => {
      const idx = this.store.penginapan.findIndex((x) =>
        this.matchesWhere(x, args.where),
      );
      if (idx === -1) throw new Error('Property not found');
      const [removed] = this.store.penginapan.splice(idx, 1);
      return removed;
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.penginapan.length;
      this.store.penginapan = [];
      return { count };
    },
  };

  public review = {
    findMany: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
      orderBy?: OrderMap;
    }): Promise<ReviewRecord[]> => {
      let list = this.store.reviews.filter((r) =>
        this.matchesWhere(r, args?.where),
      );
      if (args?.orderBy?.createdAt === 'desc') {
        list = [...list].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        );
      }
      return list.map((r) => {
        if (args?.select) return applySelect(r, args.select) as ReviewRecord;
        const res: ReviewRecord = { ...r };
        if (args?.include?.user && isRecord(args.include.user)) {
          const u = this.store.users.find((usr) => usr.id === r.userId);
          res.user = u
            ? applySelect(u, args.include.user.select as SelectMap | undefined)
            : null;
        }
        return res;
      });
    },
    findUnique: async (args: {
      where: WhereFilter;
    }): Promise<ReviewRecord | null> =>
      this.store.reviews.find((r) => this.matchesWhere(r, args.where)) || null,
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<ReviewRecord> => {
      const now = new Date();
      const d = args.data;
      const rec: ReviewRecord = {
        id: uuid(),
        userId: String(d.userId),
        penginapanId: String(d.penginapanId),
        rating: Number(d.rating),
        comment: d.comment ? String(d.comment) : null,
        createdAt: now,
        updatedAt: now,
      };
      this.store.reviews.push(rec);
      return { ...rec };
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<ReviewRecord> => {
      const r = this.store.reviews.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!r) throw new Error('Review not found');
      Object.assign(r, args.data, { updatedAt: new Date() });
      return { ...r };
    },
    delete: async (args: { where: WhereFilter }): Promise<ReviewRecord> => {
      const idx = this.store.reviews.findIndex((x) =>
        this.matchesWhere(x, args.where),
      );
      if (idx === -1) throw new Error('Review not found');
      const [removed] = this.store.reviews.splice(idx, 1);
      return removed;
    },
    deleteMany: async (args?: {
      where?: WhereFilter;
    }): Promise<{ count: number }> => {
      const before = this.store.reviews.length;
      this.store.reviews = args?.where
        ? this.store.reviews.filter((r) => !this.matchesWhere(r, args.where))
        : [];
      return { count: before - this.store.reviews.length };
    },
  };

  public cupon = {
    count: async (args?: { where?: WhereFilter }): Promise<number> =>
      this.store.cupons.filter((c) => this.matchesWhere(c, args?.where)).length,
    findUnique: async (args: {
      where: WhereFilter;
      include?: IncludeMap;
    }): Promise<CouponRecord | null> => {
      const c = this.store.cupons.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!c) return null;
      const res: CouponRecord = { ...c };
      if (args.include?.penginapan) {
        res.penginapan = c.penginapanId
          ? this.store.penginapan.find((p) => p.id === c.penginapanId) || null
          : null;
      }
      return res;
    },
    findMany: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
    }): Promise<CouponRecord[]> =>
      this.store.cupons
        .filter((c) => this.matchesWhere(c, args?.where))
        .map((c) => {
          const res: CouponRecord = { ...c };
          if (args?.include?.penginapan) {
            res.penginapan = c.penginapanId
              ? this.store.penginapan.find((p) => p.id === c.penginapanId) ||
                null
              : null;
          }
          return res;
        }),
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<CouponRecord> => {
      const d = args.data;
      const rec: CouponRecord = {
        id: uuid(),
        penginapanId: d.penginapanId ? String(d.penginapanId) : null,
        code: String(d.code),
        discountPercent: Number(d.discountPercent),
        link: d.link ? String(d.link) : null,
        expiredAt: d.expiredAt instanceof Date ? d.expiredAt : null,
        createdAt: new Date(),
      };
      this.store.cupons.push(rec);
      return { ...rec };
    },
    update: async (args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<CouponRecord> => {
      const c = this.store.cupons.find((x) =>
        this.matchesWhere(x, args.where),
      );
      if (!c) throw new Error('Coupon not found');
      const target = c as unknown as Record<string, unknown>;
      for (const [k, v] of Object.entries(args.data)) {
        if (v !== undefined) target[k] = v;
      }
      return { ...c };
    },
    delete: async (args: { where: WhereFilter }): Promise<CouponRecord> => {
      const idx = this.store.cupons.findIndex((x) =>
        this.matchesWhere(x, args.where),
      );
      if (idx === -1) throw new Error('Coupon not found');
      const [removed] = this.store.cupons.splice(idx, 1);
      return removed;
    },
    deleteMany: async (args?: {
      where?: WhereFilter;
    }): Promise<{ count: number }> => {
      const before = this.store.cupons.length;
      this.store.cupons = args?.where
        ? this.store.cupons.filter((c) => !this.matchesWhere(c, args.where))
        : [];
      return { count: before - this.store.cupons.length };
    },
  };

  public transaksiPenginapan = {
    findFirst: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
    }): Promise<BookingRecord | null> => {
      const t = this.store.transaksiPenginapan.find((x) =>
        this.matchesWhere(x, args?.where),
      );
      if (!t) return null;
      const res: BookingRecord = { ...t };
      if (args?.include?.penginapan) {
        const p =
          this.store.penginapan.find((pg) => pg.id === t.penginapanId) || null;
        if (
          p &&
          isRecord(args.include.penginapan) &&
          isRecord(args.include.penginapan.select)
        ) {
          res.penginapan = applySelect(
            p,
            args.include.penginapan.select as SelectMap,
          ) as PropertyRecord;
        } else {
          res.penginapan = p;
        }
      }
      return res;
    },
    findMany: async (args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      orderBy?: OrderMap;
    }): Promise<BookingRecord[]> => {
      let list = this.store.transaksiPenginapan.filter((t) =>
        this.matchesWhere(t, args?.where),
      );
      if (args?.orderBy?.createdAt === 'desc') {
        list = [...list].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        );
      }
      return list.map((t) => {
        const res: BookingRecord = { ...t };
        if (args?.include?.penginapan) {
          const p =
            this.store.penginapan.find((pg) => pg.id === t.penginapanId) ||
            null;
          const pgCfg = isRecord(args.include.penginapan)
            ? args.include.penginapan
            : undefined;
          const inc = pgCfg?.include as IncludeMap | undefined;
          if (p && pgCfg?.select && isRecord(pgCfg.select)) {
            const sel = pgCfg.select;
            const dest =
              this.store.kategoriDestinasi.find(
                (d) => d.id === p.kategoriDestinasiId,
              ) || null;
            res.penginapan = {
              ...(sel.id ? { id: p.id } : {}),
              ...(sel.title ? { title: p.title } : {}),
              ...(sel.kategoriDestinasi ? { kategoriDestinasi: dest } : {}),
            } as PropertyRecord;
          } else {
            res.penginapan = p ? this.hydrateProperty(p, inc) : null;
          }
        }
        if (args?.include?.kamar) {
          res.kamar =
            this.store.kategoriKamar.find((k) => k.id === t.kamarId) || null;
        }
        if (args?.include?.cupon) {
          res.cupon = t.cuponId
            ? this.store.cupons.find((c) => c.id === t.cuponId) || null
            : null;
        }
        return res;
      });
    },
    count: async (args?: { where?: WhereFilter }): Promise<number> =>
      this.store.transaksiPenginapan.filter((t) =>
        this.matchesWhere(t, args?.where),
      ).length,
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<BookingRecord> => {
      const d = args.data;
      const rec: BookingRecord = {
        id: uuid(),
        userId: String(d.userId),
        penginapanId: String(d.penginapanId),
        kamarId: String(d.kamarId),
        cuponId: d.cuponId ? String(d.cuponId) : null,
        checkIn: new Date(String(d.checkIn)),
        checkOut: new Date(String(d.checkOut)),
        jumlahDewasa: Number(d.jumlahDewasa),
        jumlahAnak: Number(d.jumlahAnak ?? 0),
        jumlahKamar: Number(d.jumlahKamar ?? 1),
        totalHarga: Number(d.totalHarga),
        createdAt: new Date(),
      };
      this.store.transaksiPenginapan.push(rec);
      return { ...rec };
    },
    deleteMany: async (args?: {
      where?: WhereFilter;
    }): Promise<{ count: number }> => {
      const before = this.store.transaksiPenginapan.length;
      this.store.transaksiPenginapan = args?.where
        ? this.store.transaksiPenginapan.filter(
            (t) => !this.matchesWhere(t, args.where),
          )
        : [];
      return { count: before - this.store.transaksiPenginapan.length };
    },
  };

  public transaksiTopup = {
    findMany: async (args?: {
      where?: WhereFilter;
      orderBy?: OrderMap;
    }): Promise<TopupRecord[]> => {
      let list = this.store.transaksiTopup.filter((t) =>
        this.matchesWhere(t, args?.where),
      );
      if (args?.orderBy?.createdAt === 'desc') {
        list = [...list].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        );
      }
      return list.map((t) => ({ ...t }));
    },
    create: async (args: {
      data: Record<string, unknown>;
    }): Promise<TopupRecord> => {
      const d = args.data;
      const rec: TopupRecord = {
        id: uuid(),
        userId: String(d.userId),
        nominal: Number(d.nominal),
        metodePembayaran: d.metodePembayaran
          ? String(d.metodePembayaran)
          : null,
        status: d.status ? String(d.status) : 'SUCCESS',
        createdAt: new Date(),
      };
      this.store.transaksiTopup.push(rec);
      return { ...rec };
    },
    deleteMany: async (): Promise<{ count: number }> => {
      const count = this.store.transaksiTopup.length;
      this.store.transaksiTopup = [];
      return { count };
    },
  };

  public async $transaction<T>(arg: (tx: DbClient) => Promise<T>): Promise<T>;
  public async $transaction(arg: Promise<unknown>[]): Promise<unknown[]>;
  public async $transaction<T>(
    arg: ((tx: DbClient) => Promise<T>) | Promise<unknown>[],
  ): Promise<T | unknown[]> {
    if (typeof arg === 'function') {
      return await arg(this);
    }
    if (Array.isArray(arg)) {
      return await Promise.all(arg);
    }
    return [];
  }

  public async $disconnect(): Promise<void> {
    return;
  }
}

export class PrismaFactory {
  public static isLiveUrl(url: string): boolean {
    if (!url) return false;
    const lower = url.toLowerCase();
    if (!lower.startsWith('postgres://') && !lower.startsWith('postgresql://')) {
      return false;
    }
    if (
      lower.includes('user:password@localhost') ||
      lower.includes('[your-password]')
    ) {
      return false;
    }
    return true;
  }

  public static createClient(): DbClient {
    if (PrismaFactory.isLiveUrl(DATABASE_URL)) {
      if (!globalForPrisma.__realPrisma) {
        globalForPrisma.__realPrisma = new PrismaClient();
      }
      return globalForPrisma.__realPrisma as unknown as DbClient;
    }
    return new MockPrisma();
  }
}

const prisma: DbClient = PrismaFactory.createClient();
export default prisma;
