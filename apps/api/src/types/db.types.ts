export type DecimalLike = number | string | { toString(): string };

export interface UserRecord {
  id: string;
  nama: string;
  username: string;
  email: string;
  password: string;
  role: string;
  address: string | null;
  tanggalLahir: Date | null;
  profileImage?: string | null;
  isVerified: boolean;
  token: string | null;
  verifyTokenExpiry: Date | null;
  savedPenginapanIds?: string[];
  createdAt: Date;
  updatedAt: Date;
  balance?: BalanceRecord | null;
  reviews?: ReviewRecord[];
  savedPenginapan?: PropertyRecord[];
}

export interface BalanceRecord {
  id: string;
  userId: string;
  saldo: DecimalLike;
  updatedAt: Date;
}

export interface CategoryRecord {
  id: string;
  nama: string;
}

export interface DestinationRecord {
  id: string;
  negara: string;
  provinsi: string;
  daerah: string;
}

export interface FacilityRecord {
  id: string;
  penginapanId: string;
  nama: string;
}

export interface RoomRecord {
  id: string;
  penginapanId: string;
  maxKasur: number;
  maxAdult: number;
  maxChild: number;
  maxKamar: number;
  harga: DecimalLike;
  hargaPerChild: DecimalLike;
}

export interface ReviewRecord {
  id: string;
  userId: string;
  penginapanId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
  user?: Partial<UserRecord> | null;
}

export interface CouponRecord {
  id: string;
  penginapanId: string | null;
  code: string;
  discountPercent: number;
  link: string | null;
  expiredAt: Date | null;
  createdAt: Date;
  penginapan?: PropertyRecord | null;
}

export interface PropertyRecord {
  id: string;
  title: string;
  kategoriPenginapanId: string;
  kategoriDestinasiId: string;
  address: string;
  description: string | null;
  umurPenginapan: number | null;
  rules: string | null;
  faq: string | null;
  image: string[];
  ratingRataRata: number;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
  kategoriPenginapan?: CategoryRecord | null;
  kategoriDestinasi?: DestinationRecord | null;
  kategoriFasilitas?: FacilityRecord[];
  kategoriKamar?: RoomRecord[];
  reviews?: ReviewRecord[];
  cupons?: CouponRecord[];
}

export interface BookingRecord {
  id: string;
  userId: string;
  penginapanId: string;
  kamarId: string;
  cuponId: string | null;
  checkIn: Date;
  checkOut: Date;
  jumlahDewasa: number;
  jumlahAnak: number;
  jumlahKamar: number;
  totalHarga: DecimalLike;
  createdAt: Date;
  penginapan?: PropertyRecord | null;
  kamar?: RoomRecord | null;
  cupon?: CouponRecord | null;
}

export interface TopupRecord {
  id: string;
  userId: string;
  nominal: DecimalLike;
  metodePembayaran: string | null;
  status: string;
  createdAt: Date;
}

export type WhereFilter = Record<string, unknown>;
export type SelectMap = Record<string, boolean>;
export type IncludeMap = Record<string, unknown>;
export type OrderMap = Record<string, 'asc' | 'desc'>;

export interface DbClient {
  user: {
    findFirst(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<UserRecord | null>;
    findUnique(args: {
      where: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<UserRecord | null>;
    findMany(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
    }): Promise<Partial<UserRecord>[]>;
    create(args: {
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<UserRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<UserRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  balance: {
    findUnique(args: { where: WhereFilter }): Promise<BalanceRecord | null>;
    create(args: { data: Record<string, unknown> }): Promise<BalanceRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<BalanceRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  kategoriPenginapan: {
    findMany(): Promise<CategoryRecord[]>;
    create(args: { data: { nama: string } }): Promise<CategoryRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  kategoriDestinasi: {
    findMany(): Promise<DestinationRecord[]>;
    findFirst(args: { where: WhereFilter }): Promise<DestinationRecord | null>;
    create(args: {
      data: { negara: string; provinsi: string; daerah: string };
    }): Promise<DestinationRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  kategoriFasilitas: {
    create(args: {
      data: { penginapanId: string; nama: string };
    }): Promise<FacilityRecord>;
    deleteMany(args?: { where?: WhereFilter }): Promise<{ count: number }>;
  };
  kategoriKamar: {
    findUnique(args: { where: WhereFilter }): Promise<RoomRecord | null>;
    findFirst(args: { where: WhereFilter }): Promise<RoomRecord | null>;
    findMany(args?: {
      where?: WhereFilter;
      select?: SelectMap;
    }): Promise<Partial<RoomRecord>[]>;
    create(args: { data: Record<string, unknown> }): Promise<RoomRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<RoomRecord>;
    deleteMany(args?: { where?: WhereFilter }): Promise<{ count: number }>;
  };
  penginapan: {
    count(args?: { where?: WhereFilter }): Promise<number>;
    findMany(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
      skip?: number;
      take?: number;
    }): Promise<PropertyRecord[]>;
    findUnique(args: {
      where: WhereFilter;
      include?: IncludeMap;
    }): Promise<PropertyRecord | null>;
    create(args: {
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<PropertyRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
      include?: IncludeMap;
    }): Promise<PropertyRecord>;
    delete(args: { where: WhereFilter }): Promise<PropertyRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  review: {
    findMany(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      select?: SelectMap;
      orderBy?: OrderMap;
    }): Promise<ReviewRecord[]>;
    findUnique(args: { where: WhereFilter }): Promise<ReviewRecord | null>;
    create(args: { data: Record<string, unknown> }): Promise<ReviewRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<ReviewRecord>;
    delete(args: { where: WhereFilter }): Promise<ReviewRecord>;
    deleteMany(args?: { where?: WhereFilter }): Promise<{ count: number }>;
  };
  cupon: {
    count(args?: { where?: WhereFilter }): Promise<number>;
    findUnique(args: {
      where: WhereFilter;
      include?: IncludeMap;
    }): Promise<CouponRecord | null>;
    findMany(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
    }): Promise<CouponRecord[]>;
    create(args: { data: Record<string, unknown> }): Promise<CouponRecord>;
    update(args: {
      where: WhereFilter;
      data: Record<string, unknown>;
    }): Promise<CouponRecord>;
    delete(args: { where: WhereFilter }): Promise<CouponRecord>;
    deleteMany(args?: { where?: WhereFilter }): Promise<{ count: number }>;
  };
  transaksiPenginapan: {
    findFirst(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
    }): Promise<BookingRecord | null>;
    findMany(args?: {
      where?: WhereFilter;
      include?: IncludeMap;
      orderBy?: OrderMap;
    }): Promise<BookingRecord[]>;
    count(args?: { where?: WhereFilter }): Promise<number>;
    create(args: { data: Record<string, unknown> }): Promise<BookingRecord>;
    deleteMany(args?: { where?: WhereFilter }): Promise<{ count: number }>;
  };
  transaksiTopup: {
    findMany(args?: {
      where?: WhereFilter;
      orderBy?: OrderMap;
    }): Promise<TopupRecord[]>;
    create(args: { data: Record<string, unknown> }): Promise<TopupRecord>;
    deleteMany(): Promise<{ count: number }>;
  };
  $transaction<T>(arg: (tx: DbClient) => Promise<T>): Promise<T>;
  $transaction(arg: Promise<unknown>[]): Promise<unknown[]>;
  $disconnect(): Promise<void>;
}
