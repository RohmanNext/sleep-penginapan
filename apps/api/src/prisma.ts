import crypto from 'crypto';

// In-memory Prisma mock pre-seeded with demo data for AI Studio runtime
// Note: Data lives in memory for the current server session (resets on container sleep).

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha256').toString('hex');
  return `${salt}:${hash}`;
};

const uuid = () => crypto.randomUUID();

interface UserRecord {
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
  savedPenginapanIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface BalanceRecord {
  id: string;
  userId: string;
  saldo: number;
  updatedAt: Date;
}

interface KategoriPenginapanRecord {
  id: string;
  nama: string;
}

interface KategoriDestinasiRecord {
  id: string;
  negara: string;
  provinsi: string;
  daerah: string;
}

interface PenginapanRecord {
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
}

interface KategoriFasilitasRecord {
  id: string;
  penginapanId: string;
  nama: string;
}

interface KategoriKamarRecord {
  id: string;
  penginapanId: string;
  maxKasur: number;
  maxAdult: number;
  maxChild: number;
  maxKamar: number;
  harga: number;
  hargaPerChild: number;
}

interface ReviewRecord {
  id: string;
  userId: string;
  penginapanId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CuponRecord {
  id: string;
  penginapanId: string | null;
  code: string;
  discountPercent: number;
  link: string | null;
  expiredAt: Date | null;
  createdAt: Date;
}

interface TransaksiPenginapanRecord {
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
  totalHarga: number;
  createdAt: Date;
}

interface TransaksiTopupRecord {
  id: string;
  userId: string;
  nominal: number;
  metodePembayaran: string | null;
  status: string;
  createdAt: Date;
}

interface Store {
  users: UserRecord[];
  balances: BalanceRecord[];
  kategoriPenginapan: KategoriPenginapanRecord[];
  kategoriDestinasi: KategoriDestinasiRecord[];
  penginapan: PenginapanRecord[];
  kategoriFasilitas: KategoriFasilitasRecord[];
  kategoriKamar: KategoriKamarRecord[];
  reviews: ReviewRecord[];
  cupons: CuponRecord[];
  transaksiPenginapan: TransaksiPenginapanRecord[];
  transaksiTopup: TransaksiTopupRecord[];
}

function createSeededStore(): Store {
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
      password: hashPassword('superadmin123'),
      role: 'superadmin',
      address: 'Pusat Pemerintahan, Jakarta',
      tanggalLahir: new Date('1985-01-01'),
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
      password: hashPassword('admin123'),
      role: 'admin',
      address: 'Mirota Kampus, Yogyakarta',
      tanggalLahir: new Date('1990-01-01'),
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
      password: hashPassword('user123'),
      role: 'user',
      address: 'Jl. Sudirman No. 123, Jakarta',
      tanggalLahir: new Date('1995-05-15'),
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
    { id: uuid(), userId: userId, saldo: 4000000, updatedAt: now },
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
  const katMap: Record<string, KategoriPenginapanRecord> = {};
  const kategoriPenginapan: KategoriPenginapanRecord[] = kategoriNames.map((nama) => {
    const rec = { id: uuid(), nama };
    katMap[nama] = rec;
    return rec;
  });

  const destinasiSeed = [
    { negara: 'Indonesia', provinsi: 'Bali', daerah: 'Ubud' },
    { negara: 'Indonesia', provinsi: 'Bali', daerah: 'Seminyak' },
    { negara: 'Indonesia', provinsi: 'Jawa Barat', daerah: 'Bandung' },
    { negara: 'Indonesia', provinsi: 'Jawa Barat', daerah: 'Lembang' },
    { negara: 'Indonesia', provinsi: 'DKI Jakarta', daerah: 'Jakarta Selatan' },
    { negara: 'Indonesia', provinsi: 'Jawa Timur', daerah: 'Malang' },
    { negara: 'Indonesia', provinsi: 'Yogyakarta', daerah: 'Sleman' },
    { negara: 'Indonesia', provinsi: 'Sumatera Utara', daerah: 'Danau Toba' },
    { negara: 'Indonesia', provinsi: 'Nusa Tenggara Barat', daerah: 'Lombok' },
    { negara: 'Indonesia', provinsi: 'Papua', daerah: 'Raja Ampat' },
    { negara: 'Jepang', provinsi: 'Tokyo', daerah: 'Shinjuku' },
    { negara: 'Jepang', provinsi: 'Tokyo', daerah: 'Shibuya' },
    { negara: 'Jepang', provinsi: 'Kyoto', daerah: 'Kyoto' },
    { negara: 'Jepang', provinsi: 'Osaka', daerah: 'Osaka' },
    { negara: 'Jepang', provinsi: 'Hokkaido', daerah: 'Sapporo' },
    { negara: 'Jepang', provinsi: 'Hokkaido', daerah: 'Niseko' },
    { negara: 'Korea Selatan', provinsi: 'Seoul', daerah: 'Gangnam' },
    { negara: 'Korea Selatan', provinsi: 'Seoul', daerah: 'Hongdae' },
    { negara: 'Korea Selatan', provinsi: 'Busan', daerah: 'Haeundae' },
    { negara: 'Korea Selatan', provinsi: 'Jeju', daerah: 'Jeju City' },
    { negara: 'Korea Selatan', provinsi: 'Jeju', daerah: 'Seogwipo' },
    { negara: 'Thailand', provinsi: 'Bangkok', daerah: 'Bangkok' },
    { negara: 'Thailand', provinsi: 'Chiang Mai', daerah: 'Chiang Mai' },
    { negara: 'Thailand', provinsi: 'Phuket', daerah: 'Patong' },
    { negara: 'Thailand', provinsi: 'Phuket', daerah: 'Kata' },
  ];

  const kategoriDestinasi: KategoriDestinasiRecord[] = destinasiSeed.map((d) => ({
    id: uuid(),
    ...d,
  }));

  const imgPrefix = (negara: string) => {
    if (negara === 'Korea Selatan') return 'korea_selatan';
    if (negara === 'Jepang') return 'jepang';
    if (negara === 'Thailand') return 'thailand';
    return 'indonesia';
  };

  const penginapanSeed = [
    { title: 'Villa Ubud Tropis', dest: 0, kat: 'villa', desc: 'Villa mewah di tengah hutan tropis Ubud dengan kolam renang infinity dan pemandangan sawah yang memukau.', addr: 'Jl. Raya Ubud No. 12, Ubud, Bali', imgSet: 1 },
    { title: 'Resort Seminyak Pantai', dest: 1, kat: 'resort', desc: 'Resort tepi pantai di Seminyak dengan akses langsung ke pantai, spa eksklusif, dan restoran fine dining.', addr: 'Jl. Kayu Aya No. 88, Seminyak, Bali', imgSet: 2 },
    { title: 'Hotel Bandung Heritage', dest: 2, kat: 'hotel', desc: 'Hotel bersejarah di pusat kota Bandung dengan arsitektur kolonial Belanda dan fasilitas modern.', addr: 'Jl. Asia Afrika No. 45, Bandung, Jawa Barat', imgSet: 4 },
    { title: 'Cabin Lembang Sejuk', dest: 3, kat: 'cabin', desc: 'Kabin nyaman di pegunungan Lembang dengan udara segar, pemandangan kebun teh, dan perapian hangat.', addr: 'Jl. Raya Lembang No. 7, Lembang, Jawa Barat', imgSet: 4 },
    { title: 'Apartement Jakarta Selatan', dest: 4, kat: 'apartement', desc: 'Apartemen modern di jantung Jakarta Selatan, dekat pusat bisnis dan hiburan kelas dunia.', addr: 'Jl. Sudirman No. 100, Jakarta Selatan', imgSet: 5 },
    { title: 'Guest House Malang Kota', dest: 5, kat: 'guest house', desc: 'Guest house nyaman di kota Malang dengan suasana rumahan, dekat wisata alam dan kuliner khas.', addr: 'Jl. Ijen No. 23, Malang, Jawa Timur', imgSet: 6 },
    { title: 'Hotel Sleman Yogya', dest: 6, kat: 'hotel', desc: 'Hotel bintang empat di Sleman dengan akses mudah ke Candi Prambanan dan Keraton Yogyakarta.', addr: 'Jl. Kaliurang KM 8, Sleman, Yogyakarta', imgSet: 7 },
    { title: 'Penginapan Danau Toba', dest: 7, kat: 'penginapan danau', desc: 'Penginapan tepi Danau Toba dengan pemandangan danau vulkanik terbesar di dunia yang spektakuler.', addr: 'Jl. Danau Toba No. 5, Parapat, Sumatera Utara', imgSet: 8 },
    { title: 'Villa Lombok Gili', dest: 8, kat: 'villa', desc: 'Villa eksklusif di Lombok dengan akses ke Gili Islands, snorkeling, dan pantai pasir putih.', addr: 'Jl. Raya Senggigi No. 15, Lombok, NTB', imgSet: 9 },
    { title: 'Resort Raja Ampat', dest: 9, kat: 'resort', desc: 'Resort mewah di Raja Ampat dengan bungalow di atas air, diving world-class, dan keindahan bawah laut.', addr: 'Jl. Waisai No. 3, Raja Ampat, Papua', imgSet: 10 },
    { title: 'Hotel Shinjuku Modern', dest: 10, kat: 'hotel', desc: 'Hotel modern di Shinjuku Tokyo dengan pemandangan kota yang menakjubkan dan akses mudah ke transportasi.', addr: '2-1 Shinjuku, Shinjuku-ku, Tokyo', imgSet: 1 },
    { title: 'Apartement Shibuya Crossing', dest: 11, kat: 'apartement', desc: 'Apartemen stylish di Shibuya, langkah kaki dari persimpangan paling terkenal di dunia.', addr: '1-1 Dogenzaka, Shibuya-ku, Tokyo', imgSet: 2 },
    { title: 'Ryokan Kyoto Tradisional', dest: 12, kat: 'guest house', desc: 'Ryokan autentik di Kyoto dengan kamar tatami, onsen pribadi, dan sarapan kaiseki tradisional.', addr: '12 Gion-machi, Higashiyama-ku, Kyoto', imgSet: 3 },
    { title: 'Hotel Osaka Dotonbori', dest: 13, kat: 'hotel', desc: 'Hotel di jantung Osaka dekat Dotonbori, surga kuliner dan hiburan malam yang tidak pernah tidur.', addr: '1-7 Dotonbori, Chuo-ku, Osaka', imgSet: 4 },
    { title: 'Cabin Sapporo Salju', dest: 14, kat: 'cabin', desc: 'Kabin hangat di Sapporo Hokkaido, sempurna untuk ski musim dingin dan festival salju terkenal.', addr: '5-1 Odori, Chuo-ku, Sapporo, Hokkaido', imgSet: 5 },
    { title: 'Resort Niseko Ski', dest: 15, kat: 'resort', desc: 'Resort ski premium di Niseko dengan salju powder terbaik di dunia dan fasilitas ski-in ski-out.', addr: 'Niseko-cho, Abuta-gun, Hokkaido', imgSet: 6 },
    { title: 'Hotel Gangnam Luxury', dest: 16, kat: 'hotel', desc: 'Hotel mewah di Gangnam Seoul, distrik paling glamor Korea dengan butik fashion dan restoran bintang.', addr: '123 Teheran-ro, Gangnam-gu, Seoul', imgSet: 1 },
    { title: 'Kost Hongdae Artsy', dest: 17, kat: 'kost', desc: 'Kost modern di Hongdae, pusat seni dan budaya anak muda Seoul dengan live music dan street art.', addr: '45 Hongik-ro, Mapo-gu, Seoul', imgSet: 2 },
    { title: 'Resort Haeundae Busan', dest: 18, kat: 'resort', desc: 'Resort tepi pantai Haeundae Busan dengan pemandangan laut Korea yang indah dan seafood segar.', addr: '264 Haeundaehaebyeon-ro, Haeundae-gu, Busan', imgSet: 3 },
    { title: 'Villa Jeju City', dest: 19, kat: 'villa', desc: 'Villa modern di Jeju City dengan pemandangan Hallasan, pantai vulkanik, dan kebun jeruk yang luas.', addr: '12 Nohyeong-dong, Jeju-si, Jeju', imgSet: 4 },
    { title: 'Guest House Seogwipo', dest: 20, kat: 'guest house', desc: 'Guest house charming di Seogwipo Jeju dengan akses ke air terjun Cheonjiyeon dan Jusangjeolli Cliff.', addr: '88 Seogwipo-si, Jeju', imgSet: 5 },
    { title: 'Hotel Bangkok Sukhumvit', dest: 21, kat: 'hotel', desc: 'Hotel bintang lima di Sukhumvit Bangkok dengan rooftop bar, spa mewah, dan akses BTS Skytrain.', addr: '88 Sukhumvit Rd, Khlong Toei, Bangkok', imgSet: 1 },
    { title: 'Resort Chiang Mai Alam', dest: 22, kat: 'resort', desc: 'Resort alam di Chiang Mai dikelilingi hutan tropis, dekat kuil kuno Doi Suthep dan pasar malam.', addr: '15 Nimman Rd, Suthep, Chiang Mai', imgSet: 2 },
    { title: 'Villa Patong Phuket', dest: 23, kat: 'villa', desc: 'Villa private di Patong Phuket dengan kolam renang infinity, pemandangan Laut Andaman, dan butler service.', addr: '22 Patong Beach Rd, Kathu, Phuket', imgSet: 3 },
    { title: 'Cabin Kata Beach Phuket', dest: 24, kat: 'cabin', desc: 'Kabin tepi pantai Kata yang tenang, jauh dari keramaian dengan snorkeling dan sunset yang memukau.', addr: '5 Kata Rd, Karon, Phuket', imgSet: 4 },
  ];

  const facilities = [
    'wifi',
    'kolam renang',
    'gym',
    'restoran',
    'parkir gratis',
    'ac',
    'breakfast',
    'laundry',
    'rooftop',
    'coworking space',
  ];

  const penginapan: PenginapanRecord[] = [];
  const kategoriFasilitas: KategoriFasilitasRecord[] = [];
  const kategoriKamar: KategoriKamarRecord[] = [];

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
      rules: 'Check-in mulai pukul 14:00 WIB. Check-out maksimal pukul 12:00 WIB. Dilarang merokok di dalam kamar. Dilarang membawa hewan peliharaan tanpa izin.',
      faq: 'Apakah tersedia sarapan? Ya, sarapan tersedia pukul 07:00 - 10:00. Apakah tersedia parkir? Ya, parkir gratis untuk semua tamu.',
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

  const cupons: CuponRecord[] = [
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
  const targetKamar = kategoriKamar.find((k) => k.penginapanId === targetPenginapan.id)!;
  const transaksiPenginapan: TransaksiPenginapanRecord[] = [];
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
      totalHarga: targetKamar.harga * 3,
      createdAt: now,
    });
  }

  const reviews: ReviewRecord[] = [
    {
      id: uuid(),
      userId,
      penginapanId: targetPenginapan.id,
      rating: 5,
      comment: 'Villa sangat bersih, kolam renang nyaman dan pemandangan sawah Ubud luar biasa!',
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

const globalForPrisma = globalThis as unknown as { __penginapanMockStore?: Store };
const store: Store = globalForPrisma.__penginapanMockStore ?? createSeededStore();
if (!globalForPrisma.__penginapanMockStore) {
  globalForPrisma.__penginapanMockStore = store;
}

function applySelect(obj: any, select?: Record<string, boolean>) {
  if (!select) return { ...obj };
  const result: Record<string, any> = {};
  for (const key of Object.keys(select)) {
    if (select[key]) result[key] = obj[key];
  }
  return result;
}

function hydratePenginapan(p: PenginapanRecord, include?: any): any {
  const res: any = { ...p };
  if (!include) return res;
  if (include.kategoriPenginapan) {
    res.kategoriPenginapan = store.kategoriPenginapan.find((k) => k.id === p.kategoriPenginapanId) || null;
  }
  if (include.kategoriDestinasi) {
    res.kategoriDestinasi = store.kategoriDestinasi.find((d) => d.id === p.kategoriDestinasiId) || null;
  }
  if (include.kategoriFasilitas) {
    res.kategoriFasilitas = store.kategoriFasilitas.filter((f) => f.penginapanId === p.id);
  }
  if (include.kategoriKamar) {
    res.kategoriKamar = store.kategoriKamar.filter((k) => k.penginapanId === p.id);
  }
  if (include.cupons) {
    res.cupons = store.cupons.filter((c) => c.penginapanId === p.id);
  }
  if (include.reviews) {
    const revs = store.reviews.filter((r) => r.penginapanId === p.id);
    if (typeof include.reviews === 'object' && include.reviews.include?.user) {
      res.reviews = revs.map((r) => {
        const u = store.users.find((usr) => usr.id === r.userId);
        const userSelect = include.reviews.include.user.select;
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

function hydrateUser(u: UserRecord, include?: any, select?: Record<string, boolean>): any {
  if (select) return applySelect(u, select);
  const res: any = { ...u };
  if (!include) return res;
  if (include.balance) {
    res.balance = store.balances.find((b) => b.userId === u.id) || null;
  }
  if (include.reviews) {
    res.reviews = store.reviews.filter((r) => r.userId === u.id);
  }
  if (include.savedPenginapan) {
    res.savedPenginapan = store.penginapan
      .filter((p) => u.savedPenginapanIds.includes(p.id))
      .map((p) =>
        hydratePenginapan(p, {
          kategoriPenginapan: true,
          kategoriDestinasi: true,
          kategoriKamar: true,
          kategoriFasilitas: true,
        })
      );
  }
  return res;
}

function matchesWhere(item: any, where?: any): boolean {
  if (!where) return true;
  for (const [key, val] of Object.entries(where)) {
    if (val === undefined) continue;
    if (key === 'OR' && Array.isArray(val)) {
      if (!val.some((sub) => matchesWhere(item, sub))) return false;
      continue;
    }
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      const cond = val as any;
      if ('contains' in cond) {
        const str = String(item[key] ?? '');
        const target = String(cond.contains ?? '');
        if (cond.mode === 'insensitive') {
          if (!str.toLowerCase().includes(target.toLowerCase())) return false;
        } else {
          if (!str.includes(target)) return false;
        }
        continue;
      }
      if ('in' in cond && Array.isArray(cond.in)) {
        if (!cond.in.includes(item[key])) return false;
        continue;
      }
      // Nested relation filter (e.g. cupon.findMany where: { penginapan: { userId } })
      if (key === 'penginapan') {
        const p = store.penginapan.find((pg) => pg.id === item.penginapanId);
        if (!p || !matchesWhere(p, val)) return false;
        continue;
      }
    }
    if (item[key] !== val) return false;
  }
  return true;
}

const prismaMock: any = {
  user: {
    async findFirst({ where, include, select }: any = {}) {
      const u = store.users.find((x) => matchesWhere(x, where));
      return u ? hydrateUser(u, include, select) : null;
    },
    async findUnique({ where, include, select }: any) {
      const u = store.users.find((x) => matchesWhere(x, where));
      return u ? hydrateUser(u, include, select) : null;
    },
    async findMany({ where, include, select }: any = {}) {
      return store.users
        .filter((x) => matchesWhere(x, where))
        .map((u) => hydrateUser(u, include, select));
    },
    async create({ data, include }: any) {
      const now = new Date();
      const newUser: UserRecord = {
        id: uuid(),
        nama: data.nama,
        username: data.username,
        email: data.email,
        password: data.password,
        role: data.role || 'user',
        address: data.address ?? null,
        tanggalLahir: data.tanggalLahir ?? null,
        profileImage: data.profileImage ?? null,
        isVerified: data.isVerified ?? true,
        token: data.token ?? null,
        verifyTokenExpiry: data.verifyTokenExpiry ?? null,
        savedPenginapanIds: [],
        createdAt: now,
        updatedAt: now,
      };
      store.users.push(newUser);
      if (data.balance?.create) {
        store.balances.push({
          id: uuid(),
          userId: newUser.id,
          saldo: Number(data.balance.create.saldo ?? 0),
          updatedAt: now,
        });
      }
      return hydrateUser(newUser, include);
    },
    async update({ where, data, include }: any) {
      const u = store.users.find((x) => matchesWhere(x, where));
      if (!u) throw new Error('User not found');
      if (data.savedPenginapan?.connect?.id) {
        const pid = data.savedPenginapan.connect.id;
        if (!u.savedPenginapanIds.includes(pid)) u.savedPenginapanIds.push(pid);
      }
      if (data.savedPenginapan?.disconnect?.id) {
        const pid = data.savedPenginapan.disconnect.id;
        u.savedPenginapanIds = u.savedPenginapanIds.filter((id) => id !== pid);
      }
      for (const [k, v] of Object.entries(data)) {
        if (k === 'savedPenginapan' || v === undefined) continue;
        (u as any)[k] = v;
      }
      u.updatedAt = new Date();
      return hydrateUser(u, include);
    },
    async deleteMany() {
      const count = store.users.length;
      store.users = [];
      return { count };
    },
  },

  balance: {
    async findUnique({ where }: any) {
      return store.balances.find((b) => matchesWhere(b, where)) || null;
    },
    async create({ data }: any) {
      const rec: BalanceRecord = {
        id: uuid(),
        userId: data.userId,
        saldo: Number(data.saldo ?? 0),
        updatedAt: new Date(),
      };
      store.balances.push(rec);
      return { ...rec };
    },
    async update({ where, data }: any) {
      const b = store.balances.find((x) => matchesWhere(x, where));
      if (!b) throw new Error('Balance not found');
      if (typeof data.saldo === 'number') {
        b.saldo = data.saldo;
      } else if (data.saldo && typeof data.saldo === 'object') {
        if (data.saldo.increment !== undefined) b.saldo += Number(data.saldo.increment);
        if (data.saldo.decrement !== undefined) b.saldo -= Number(data.saldo.decrement);
      }
      b.updatedAt = new Date();
      return { ...b };
    },
    async deleteMany() {
      const count = store.balances.length;
      store.balances = [];
      return { count };
    },
  },

  kategoriPenginapan: {
    async findMany() {
      return store.kategoriPenginapan.map((k) => ({ ...k }));
    },
    async create({ data }: any) {
      const rec = { id: uuid(), nama: data.nama };
      store.kategoriPenginapan.push(rec);
      return { ...rec };
    },
    async deleteMany() {
      const count = store.kategoriPenginapan.length;
      store.kategoriPenginapan = [];
      return { count };
    },
  },

  kategoriDestinasi: {
    async findMany() {
      return store.kategoriDestinasi.map((d) => ({ ...d }));
    },
    async findFirst({ where }: any) {
      return store.kategoriDestinasi.find((d) => matchesWhere(d, where)) || null;
    },
    async create({ data }: any) {
      const rec = { id: uuid(), negara: data.negara, provinsi: data.provinsi, daerah: data.daerah };
      store.kategoriDestinasi.push(rec);
      return { ...rec };
    },
    async deleteMany() {
      const count = store.kategoriDestinasi.length;
      store.kategoriDestinasi = [];
      return { count };
    },
  },

  kategoriFasilitas: {
    async create({ data }: any) {
      const rec = { id: uuid(), penginapanId: data.penginapanId, nama: data.nama };
      store.kategoriFasilitas.push(rec);
      return { ...rec };
    },
    async deleteMany({ where }: any = {}) {
      const before = store.kategoriFasilitas.length;
      store.kategoriFasilitas = where
        ? store.kategoriFasilitas.filter((f) => !matchesWhere(f, where))
        : [];
      return { count: before - store.kategoriFasilitas.length };
    },
  },

  kategoriKamar: {
    async findUnique({ where }: any) {
      return store.kategoriKamar.find((k) => matchesWhere(k, where)) || null;
    },
    async findFirst({ where }: any) {
      return store.kategoriKamar.find((k) => matchesWhere(k, where)) || null;
    },
    async findMany({ where, select }: any = {}) {
      return store.kategoriKamar
        .filter((k) => matchesWhere(k, where))
        .map((k) => (select ? applySelect(k, select) : { ...k }));
    },
    async create({ data }: any) {
      const rec: KategoriKamarRecord = {
        id: uuid(),
        penginapanId: data.penginapanId,
        maxKasur: Number(data.maxKasur),
        maxAdult: Number(data.maxAdult),
        maxChild: Number(data.maxChild),
        maxKamar: Number(data.maxKamar ?? 1),
        harga: Number(data.harga),
        hargaPerChild: Number(data.hargaPerChild ?? 0),
      };
      store.kategoriKamar.push(rec);
      return { ...rec };
    },
    async deleteMany({ where }: any = {}) {
      const before = store.kategoriKamar.length;
      store.kategoriKamar = where
        ? store.kategoriKamar.filter((k) => !matchesWhere(k, where))
        : [];
      return { count: before - store.kategoriKamar.length };
    },
  },

  penginapan: {
    async findMany({ where, include }: any = {}) {
      return store.penginapan
        .filter((p) => matchesWhere(p, where))
        .map((p) => hydratePenginapan(p, include));
    },
    async findUnique({ where, include }: any) {
      const p = store.penginapan.find((x) => matchesWhere(x, where));
      return p ? hydratePenginapan(p, include) : null;
    },
    async create({ data, include }: any) {
      const now = new Date();
      const newP: PenginapanRecord = {
        id: uuid(),
        userId: data.userId ?? null,
        title: data.title,
        kategoriPenginapanId: data.kategoriPenginapanId,
        kategoriDestinasiId: data.kategoriDestinasiId,
        address: data.address,
        description: data.description ?? null,
        umurPenginapan: data.umurPenginapan ?? null,
        rules: data.rules ?? null,
        faq: data.faq ?? null,
        image: Array.isArray(data.image) ? data.image : [],
        ratingRataRata: Number(data.ratingRataRata ?? 0),
        createdAt: now,
        updatedAt: now,
      };
      store.penginapan.push(newP);
      if (data.kategoriFasilitas?.create) {
        for (const f of data.kategoriFasilitas.create) {
          store.kategoriFasilitas.push({ id: uuid(), penginapanId: newP.id, nama: f.nama });
        }
      }
      if (data.kategoriKamar?.create) {
        for (const k of data.kategoriKamar.create) {
          store.kategoriKamar.push({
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
      return hydratePenginapan(newP, include);
    },
    async update({ where, data, include }: any) {
      const p = store.penginapan.find((x) => matchesWhere(x, where));
      if (!p) throw new Error('Penginapan not found');
      for (const [k, v] of Object.entries(data)) {
        if (k === 'kategoriFasilitas' || k === 'kategoriKamar' || v === undefined) continue;
        (p as any)[k] = v;
      }
      if (data.kategoriFasilitas?.create) {
        for (const f of data.kategoriFasilitas.create) {
          store.kategoriFasilitas.push({ id: uuid(), penginapanId: p.id, nama: f.nama });
        }
      }
      if (data.kategoriKamar?.create) {
        for (const k of data.kategoriKamar.create) {
          store.kategoriKamar.push({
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
      p.updatedAt = new Date();
      return hydratePenginapan(p, include);
    },
    async delete({ where }: any) {
      const idx = store.penginapan.findIndex((x) => matchesWhere(x, where));
      if (idx === -1) throw new Error('Penginapan not found');
      const [removed] = store.penginapan.splice(idx, 1);
      return removed;
    },
    async deleteMany() {
      const count = store.penginapan.length;
      store.penginapan = [];
      return { count };
    },
  },

  review: {
    async findMany({ where, include, select, orderBy }: any = {}) {
      let list = store.reviews.filter((r) => matchesWhere(r, where));
      if (orderBy?.createdAt === 'desc') {
        list = [...list].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      return list.map((r) => {
        if (select) return applySelect(r, select);
        const res: any = { ...r };
        if (include?.user) {
          const u = store.users.find((usr) => usr.id === r.userId);
          res.user = u ? applySelect(u, include.user.select) : null;
        }
        return res;
      });
    },
    async findUnique({ where }: any) {
      return store.reviews.find((r) => matchesWhere(r, where)) || null;
    },
    async create({ data }: any) {
      const now = new Date();
      const rec: ReviewRecord = {
        id: uuid(),
        userId: data.userId,
        penginapanId: data.penginapanId,
        rating: Number(data.rating),
        comment: data.comment ?? null,
        createdAt: now,
        updatedAt: now,
      };
      store.reviews.push(rec);
      return { ...rec };
    },
    async update({ where, data }: any) {
      const r = store.reviews.find((x) => matchesWhere(x, where));
      if (!r) throw new Error('Review not found');
      Object.assign(r, data, { updatedAt: new Date() });
      return { ...r };
    },
    async delete({ where }: any) {
      const idx = store.reviews.findIndex((x) => matchesWhere(x, where));
      if (idx === -1) throw new Error('Review not found');
      const [removed] = store.reviews.splice(idx, 1);
      return removed;
    },
    async deleteMany({ where }: any = {}) {
      const before = store.reviews.length;
      store.reviews = where ? store.reviews.filter((r) => !matchesWhere(r, where)) : [];
      return { count: before - store.reviews.length };
    },
  },

  cupon: {
    async count({ where }: any = {}) {
      return store.cupons.filter((c) => matchesWhere(c, where)).length;
    },
    async findUnique({ where, include }: any) {
      const c = store.cupons.find((x) => matchesWhere(x, where));
      if (!c) return null;
      const res: any = { ...c };
      if (include?.penginapan) {
        res.penginapan = c.penginapanId
          ? store.penginapan.find((p) => p.id === c.penginapanId) || null
          : null;
      }
      return res;
    },
    async findMany({ where, include }: any = {}) {
      return store.cupons
        .filter((c) => matchesWhere(c, where))
        .map((c) => {
          const res: any = { ...c };
          if (include?.penginapan) {
            res.penginapan = c.penginapanId
              ? store.penginapan.find((p) => p.id === c.penginapanId) || null
              : null;
          }
          return res;
        });
    },
    async create({ data }: any) {
      const rec: CuponRecord = {
        id: uuid(),
        penginapanId: data.penginapanId ?? null,
        code: data.code,
        discountPercent: Number(data.discountPercent),
        link: data.link ?? null,
        expiredAt: data.expiredAt ?? null,
        createdAt: new Date(),
      };
      store.cupons.push(rec);
      return { ...rec };
    },
    async update({ where, data }: any) {
      const c = store.cupons.find((x) => matchesWhere(x, where));
      if (!c) throw new Error('Coupon not found');
      for (const [k, v] of Object.entries(data)) {
        if (v !== undefined) (c as any)[k] = v;
      }
      return { ...c };
    },
    async delete({ where }: any) {
      const idx = store.cupons.findIndex((x) => matchesWhere(x, where));
      if (idx === -1) throw new Error('Coupon not found');
      const [removed] = store.cupons.splice(idx, 1);
      return removed;
    },
    async deleteMany({ where }: any = {}) {
      const before = store.cupons.length;
      store.cupons = where ? store.cupons.filter((c) => !matchesWhere(c, where)) : [];
      return { count: before - store.cupons.length };
    },
  },

  transaksiPenginapan: {
    async findFirst({ where, include }: any = {}) {
      const t = store.transaksiPenginapan.find((x) => matchesWhere(x, where));
      if (!t) return null;
      const res: any = { ...t };
      if (include?.penginapan) {
        const p = store.penginapan.find((pg) => pg.id === t.penginapanId) || null;
        if (p && typeof include.penginapan === 'object' && include.penginapan.select) {
          res.penginapan = applySelect(p, include.penginapan.select);
        } else {
          res.penginapan = p;
        }
      }
      return res;
    },
    async findMany({ where, include, orderBy }: any = {}) {
      let list = store.transaksiPenginapan.filter((t) => matchesWhere(t, where));
      if (orderBy?.createdAt === 'desc') {
        list = [...list].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      return list.map((t) => {
        const res: any = { ...t };
        if (include?.penginapan) {
          const p = store.penginapan.find((pg) => pg.id === t.penginapanId) || null;
          res.penginapan = p
            ? hydratePenginapan(
                p,
                typeof include.penginapan === 'object' ? include.penginapan.include : undefined
              )
            : null;
        }
        if (include?.kamar) {
          res.kamar = store.kategoriKamar.find((k) => k.id === t.kamarId) || null;
        }
        if (include?.cupon) {
          res.cupon = t.cuponId ? store.cupons.find((c) => c.id === t.cuponId) || null : null;
        }
        return res;
      });
    },
    async count({ where }: any = {}) {
      return store.transaksiPenginapan.filter((t) => matchesWhere(t, where)).length;
    },
    async create({ data }: any) {
      const rec: TransaksiPenginapanRecord = {
        id: uuid(),
        userId: data.userId,
        penginapanId: data.penginapanId,
        kamarId: data.kamarId,
        cuponId: data.cuponId ?? null,
        checkIn: new Date(data.checkIn),
        checkOut: new Date(data.checkOut),
        jumlahDewasa: Number(data.jumlahDewasa),
        jumlahAnak: Number(data.jumlahAnak ?? 0),
        jumlahKamar: Number(data.jumlahKamar ?? 1),
        totalHarga: Number(data.totalHarga),
        createdAt: new Date(),
      };
      store.transaksiPenginapan.push(rec);
      return { ...rec };
    },
    async deleteMany({ where }: any = {}) {
      const before = store.transaksiPenginapan.length;
      store.transaksiPenginapan = where
        ? store.transaksiPenginapan.filter((t) => !matchesWhere(t, where))
        : [];
      return { count: before - store.transaksiPenginapan.length };
    },
  },

  transaksiTopup: {
    async findMany({ where, orderBy }: any = {}) {
      let list = store.transaksiTopup.filter((t) => matchesWhere(t, where));
      if (orderBy?.createdAt === 'desc') {
        list = [...list].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      return list.map((t) => ({ ...t }));
    },
    async create({ data }: any) {
      const rec: TransaksiTopupRecord = {
        id: uuid(),
        userId: data.userId,
        nominal: Number(data.nominal),
        metodePembayaran: data.metodePembayaran ?? null,
        status: data.status ?? 'SUCCESS',
        createdAt: new Date(),
      };
      store.transaksiTopup.push(rec);
      return { ...rec };
    },
    async deleteMany() {
      const count = store.transaksiTopup.length;
      store.transaksiTopup = [];
      return { count };
    },
  },

  async $transaction(arg: any) {
    if (typeof arg === 'function') {
      return await arg(prismaMock);
    }
    if (Array.isArray(arg)) {
      return await Promise.all(arg);
    }
    return [];
  },

  async $disconnect() {
    return;
  },
};

export default prismaMock;
