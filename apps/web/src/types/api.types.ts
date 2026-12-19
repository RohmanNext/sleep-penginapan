export interface ApiCategory {
  id: string;
  nama: string;
}

export interface ApiDestination {
  id: string;
  negara: string;
  provinsi: string;
  daerah: string;
}

export interface ApiFacility {
  id?: string;
  penginapanId?: string;
  nama: string;
}

export interface ApiRoom {
  id: string;
  penginapanId?: string;
  maxKasur: number;
  maxAdult: number;
  maxChild: number;
  maxKamar: number;
  harga: number | string;
  hargaPerChild: number | string;
}

export interface ApiReview {
  id: string;
  userId: string;
  penginapanId: string;
  rating: number;
  comment: string | null;
  createdAt?: string;
  user?: {
    id: string;
    nama: string;
    username: string;
  } | null;
}

export interface ApiCoupon {
  id: string;
  penginapanId?: string | null;
  code: string;
  discountPercent: number;
  link?: string | null;
  expiredAt?: string | null;
  penginapan?: {
    id: string;
    title: string;
  } | null;
}

export interface ApiProperty {
  id: string;
  userId?: string | null;
  title: string;
  kategoriPenginapanId: string;
  kategoriDestinasiId: string;
  address: string;
  description?: string | null;
  umurPenginapan?: number | null;
  rules?: string | null;
  faq?: string | null;
  image?: string[];
  ratingRataRata?: number;
  kategoriPenginapan?: ApiCategory | null;
  kategoriDestinasi?: ApiDestination | null;
  kategoriFasilitas?: ApiFacility[];
  kategoriKamar?: ApiRoom[];
  reviews?: ApiReview[];
  cupons?: ApiCoupon[];
}

export interface ApiBooking {
  id: string;
  userId: string;
  penginapanId: string;
  kamarId: string;
  cuponId?: string | null;
  checkIn: string;
  checkOut: string;
  jumlahDewasa: number;
  jumlahAnak: number;
  jumlahKamar: number;
  totalHarga: number | string;
  createdAt: string;
  penginapan?: {
    id?: string;
    title?: string;
    image?: string[];
    kategoriDestinasi?: ApiDestination | null;
  } | null;
}

export interface ApiBalanceTx {
  id: string;
  userId: string;
  nominal: number | string;
  metodePembayaran?: string | null;
  status: string;
  createdAt: string;
}

export interface ApiUser {
  id: string;
  nama: string;
  username: string;
  email: string;
  role: 'superadmin' | 'admin' | 'user';
  address?: string | null;
  tanggalLahir?: string | null;
  profileImage?: string | null;
  balance?: {
    id: string;
    saldo: number | string;
  } | null;
  savedPenginapan?: ApiProperty[];
}

export interface TrendingProvince {
  provinsi: string;
  negara: string;
  count: number;
}

interface AxiosLikeError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const err = error as AxiosLikeError;
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    if (err.message) {
      return err.message;
    }
  }
  return fallback;
}
