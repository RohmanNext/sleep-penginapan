import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

const hashPassword = (password: string): string => {
  const iterations = 100_000;
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(password, salt, iterations, 64, 'sha256')
    .toString('hex');
  return `${iterations}$${salt}:${hash}`;
};

async function main() {
  console.log('Clearing database tables...');

  await prisma.transaksiPenginapan.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.cupon.deleteMany({});
  await prisma.kategoriFasilitas.deleteMany({});
  await prisma.kategoriKamar.deleteMany({});
  await prisma.penginapan.deleteMany({});
  await prisma.kategoriPenginapan.deleteMany({});
  await prisma.kategoriDestinasi.deleteMany({});
  await prisma.balance.deleteMany({});
  await prisma.transaksiTopup.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Tables cleared.');

  // ─── 1. Users ────────────────────────────────────────────────────────────────
  console.log('Seeding Users...');

  const superadminPassword = process.env.SEED_SUPERADMIN_PASSWORD || 'superadmin123';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const userPassword = process.env.SEED_USER_PASSWORD || 'user123';

  const superadminUser = await prisma.user.create({
    data: {
      nama: 'Super Administrator',
      username: 'superadmin',
      email: 'superadmin@superadmin.com',
      password: hashPassword(superadminPassword),
      role: 'superadmin',
      address: 'Central District, Jakarta',
      tanggalLahir: new Date('1985-01-01'),
      isVerified: true,
      balance: { create: { saldo: 4000000 } },
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      nama: 'Administrator',
      username: 'admin',
      email: 'admin@admin.com',
      password: hashPassword(adminPassword),
      role: 'admin',
      address: 'Campus District, Yogyakarta',
      tanggalLahir: new Date('1990-01-01'),
      isVerified: true,
      balance: { create: { saldo: 4000000 } },
    },
  });

  const normalUser = await prisma.user.create({
    data: {
      nama: 'User',
      username: 'user',
      email: 'user@user.com',
      password: hashPassword(userPassword),
      role: 'user',
      address: '123 Sudirman St, Jakarta',
      tanggalLahir: new Date('1995-05-15'),
      isVerified: true,
      balance: { create: { saldo: 4000000 } },
    },
  });

  // ─── 2. Stay Categories ──────────────────────────────────────────────────────
  const kategoriList = ['hotel', 'villa', 'apartement', 'guest house', 'kost', 'resort', 'cabin', 'penginapan danau'];
  const katMap: Record<string, { id: string; nama: string }> = {};
  for (const name of kategoriList) {
    katMap[name] = await prisma.kategoriPenginapan.create({ data: { nama: name } });
  }

  // ─── 3. Destinations (25 unique across 4 countries) ──────────────────────────
  // Indonesia: 10, Japan: 6, South Korea: 5, Thailand: 4
  const destinasiData = [
    // Indonesia (10)
    { negara: 'Indonesia', provinsi: 'Bali',                daerah: 'Ubud' },
    { negara: 'Indonesia', provinsi: 'Bali',                daerah: 'Seminyak' },
    { negara: 'Indonesia', provinsi: 'West Java',           daerah: 'Bandung' },
    { negara: 'Indonesia', provinsi: 'West Java',           daerah: 'Lembang' },
    { negara: 'Indonesia', provinsi: 'DKI Jakarta',         daerah: 'South Jakarta' },
    { negara: 'Indonesia', provinsi: 'East Java',           daerah: 'Malang' },
    { negara: 'Indonesia', provinsi: 'Yogyakarta',          daerah: 'Sleman' },
    { negara: 'Indonesia', provinsi: 'North Sumatra',       daerah: 'Lake Toba' },
    { negara: 'Indonesia', provinsi: 'West Nusa Tenggara',  daerah: 'Lombok' },
    { negara: 'Indonesia', provinsi: 'Papua',               daerah: 'Raja Ampat' },
    // Japan (6)
    { negara: 'Japan',     provinsi: 'Tokyo',               daerah: 'Shinjuku' },
    { negara: 'Japan',     provinsi: 'Tokyo',               daerah: 'Shibuya' },
    { negara: 'Japan',     provinsi: 'Kyoto',               daerah: 'Kyoto' },
    { negara: 'Japan',     provinsi: 'Osaka',               daerah: 'Osaka' },
    { negara: 'Japan',     provinsi: 'Hokkaido',            daerah: 'Sapporo' },
    { negara: 'Japan',     provinsi: 'Hokkaido',            daerah: 'Niseko' },
    // South Korea (5)
    { negara: 'South Korea', provinsi: 'Seoul',             daerah: 'Gangnam' },
    { negara: 'South Korea', provinsi: 'Seoul',             daerah: 'Hongdae' },
    { negara: 'South Korea', provinsi: 'Busan',             daerah: 'Haeundae' },
    { negara: 'South Korea', provinsi: 'Jeju',              daerah: 'Jeju City' },
    { negara: 'South Korea', provinsi: 'Jeju',              daerah: 'Seogwipo' },
    // Thailand (4)
    { negara: 'Thailand',  provinsi: 'Bangkok',             daerah: 'Bangkok' },
    { negara: 'Thailand',  provinsi: 'Chiang Mai',          daerah: 'Chiang Mai' },
    { negara: 'Thailand',  provinsi: 'Phuket',              daerah: 'Patong' },
    { negara: 'Thailand',  provinsi: 'Phuket',              daerah: 'Kata' },
  ];

  const destInstances: { id: string; negara: string; provinsi: string; daerah: string }[] = [];
  for (const dest of destinasiData) {
    destInstances.push(await prisma.kategoriDestinasi.create({ data: dest }));
  }

  // ─── 4. Image helper ─────────────────────────────────────────────────────────
  const imgPrefix = (negara: string) => {
    if (negara === 'South Korea') return 'korea_selatan';
    if (negara === 'Japan') return 'jepang';
    if (negara === 'Thailand') return 'thailand';
    return 'indonesia';
  };

  // ─── 5. Stay data (25) ───────────────────────────────────────────────────────
  const penginapanData = [
    // Indonesia
    { title: 'Ubud Tropical Villa', dest: 0, kat: 'villa', desc: 'Luxury villa nestled in Ubud tropical forest with an infinity pool and lush rice terrace views.', addr: 'Jl. Raya Ubud No. 12, Ubud, Bali', imgSet: 1 },
    { title: 'Seminyak Beach Resort', dest: 1, kat: 'resort', desc: 'Beachfront resort in Seminyak offering direct ocean access, exclusive spa, and fine dining.', addr: 'Jl. Kayu Aya No. 88, Seminyak, Bali', imgSet: 2 },
    { title: 'Bandung Heritage Hotel', dest: 2, kat: 'hotel', desc: 'Historic boutique hotel in central Bandung blending colonial architecture with modern comforts.', addr: 'Jl. Asia Afrika No. 45, Bandung, West Java', imgSet: 4 },
    { title: 'Lembang Pine Cabin', dest: 3, kat: 'cabin', desc: 'Cozy highland cabin in Lembang with crisp mountain air, tea plantation views, and a warm fireplace.', addr: 'Jl. Raya Lembang No. 7, Lembang, West Java', imgSet: 4 },
    { title: 'South Jakarta Skyline Suite', dest: 4, kat: 'apartement', desc: 'Modern city apartment in South Jakarta close to premier business districts and dining hubs.', addr: 'Jl. Sudirman No. 100, South Jakarta', imgSet: 5 },
    { title: 'Malang Courtyard Guest House', dest: 5, kat: 'guest house', desc: 'Warm and welcoming guest house in Malang near scenic mountain attractions and local cafes.', addr: 'Jl. Ijen No. 23, Malang, East Java', imgSet: 6 },
    { title: 'Sleman Royal Hotel', dest: 6, kat: 'hotel', desc: 'Four-star hotel in Sleman offering effortless access to Prambanan Temple and Yogyakarta heritage sites.', addr: 'Jl. Kaliurang KM 8, Sleman, Yogyakarta', imgSet: 7 },
    { title: 'Lake Toba Horizon Lodge', dest: 7, kat: 'penginapan danau', desc: 'Lakeside sanctuary overlooking Lake Toba with panoramic views of the volcanic highlands.', addr: 'Jl. Danau Toba No. 5, Parapat, North Sumatra', imgSet: 8 },
    { title: 'Lombok Gili Sanctuary', dest: 8, kat: 'villa', desc: 'Private island-style villa in Lombok with snorkeling access, turquoise bays, and white-sand beaches.', addr: 'Jl. Raya Senggigi No. 15, Lombok, West Nusa Tenggara', imgSet: 9 },
    { title: 'Raja Ampat Overwater Resort', dest: 9, kat: 'resort', desc: 'Eco-luxury resort in Raja Ampat featuring overwater bungalows and world-class coral diving.', addr: 'Jl. Waisai No. 3, Raja Ampat, Papua', imgSet: 10 },
    // Japan
    { title: 'Shinjuku Horizon Hotel', dest: 10, kat: 'hotel', desc: 'Contemporary high-rise hotel in Shinjuku, Tokyo with skyline views and direct rail links.', addr: '2-1 Shinjuku, Shinjuku-ku, Tokyo', imgSet: 1 },
    { title: 'Shibuya Crossing Loft', dest: 11, kat: 'apartement', desc: 'Stylish minimalist apartment steps away from the iconic Shibuya Scramble Crossing.', addr: '1-1 Dogenzaka, Shibuya-ku, Tokyo', imgSet: 2 },
    { title: 'Kyoto Heritage Ryokan', dest: 12, kat: 'guest house', desc: 'Authentic Kyoto ryokan with tatami rooms, private onsen baths, and seasonal kaiseki breakfast.', addr: '12 Gion-machi, Higashiyama-ku, Kyoto', imgSet: 3 },
    { title: 'Dotonbori Canal Hotel', dest: 13, kat: 'hotel', desc: 'Vibrant boutique stay in central Osaka near Dotonbori dining streets and nightlife.', addr: '1-7 Dotonbori, Chuo-ku, Osaka', imgSet: 4 },
    { title: 'Sapporo Snow Timber Cabin', dest: 14, kat: 'cabin', desc: 'Warm timber cabin in Sapporo, Hokkaido ideal for winter ski trips and snow festivals.', addr: '5-1 Odori, Chuo-ku, Sapporo, Hokkaido', imgSet: 5 },
    { title: 'Niseko Alpine Ski Resort', dest: 15, kat: 'resort', desc: 'Premium ski-in ski-out resort in Niseko famous for deep powder slopes and alpine hot springs.', addr: 'Niseko-cho, Abuta-gun, Hokkaido', imgSet: 6 },
    // South Korea
    { title: 'Gangnam Prestige Hotel', dest: 16, kat: 'hotel', desc: 'Upscale hotel in Gangnam, Seoul surrounded by designer boutiques and acclaimed restaurants.', addr: '123 Teheran-ro, Gangnam-gu, Seoul', imgSet: 1 },
    { title: 'Hongdae Creative Studio', dest: 17, kat: 'kost', desc: 'Modern studio stay in Hongdae near indie galleries, cafes, and live music streets.', addr: '45 Hongik-ro, Mapo-gu, Seoul', imgSet: 2 },
    { title: 'Haeundae Ocean Resort', dest: 18, kat: 'resort', desc: 'Seaside resort along Haeundae Beach in Busan with panoramic ocean views and spa lounges.', addr: '264 Haeundaehaebyeon-ro, Haeundae-gu, Busan', imgSet: 3 },
    { title: 'Jeju Volcanic Villa', dest: 19, kat: 'villa', desc: 'Serene modern villa in Jeju City overlooking Hallasan Mountain and coastal lava cliffs.', addr: '12 Nohyeong-dong, Jeju-si, Jeju', imgSet: 4 },
    { title: 'Seogwipo Waterfall House', dest: 20, kat: 'guest house', desc: 'Charming boutique guest house in Seogwipo close to Cheonjiyeon Falls and scenic coastal trails.', addr: '88 Seogwipo-si, Jeju', imgSet: 5 },
    // Thailand
    { title: 'Sukhumvit Skyline Hotel', dest: 21, kat: 'hotel', desc: 'Five-star city hotel on Sukhumvit Road with rooftop lounge, luxury spa, and BTS Skytrain access.', addr: '88 Sukhumvit Rd, Khlong Toei, Bangkok', imgSet: 1 },
    { title: 'Chiang Mai Rainforest Resort', dest: 22, kat: 'resort', desc: 'Tranquil jungle retreat in Chiang Mai near historic Doi Suthep temples and night bazaars.', addr: '15 Nimman Rd, Suthep, Chiang Mai', imgSet: 2 },
    { title: 'Patong Cliff Villa', dest: 23, kat: 'villa', desc: 'Private pool villa in Patong, Phuket with sweeping Andaman Sea sunset views.', addr: '22 Patong Beach Rd, Kathu, Phuket', imgSet: 3 },
    { title: 'Kata Sunset Beach Cabin', dest: 24, kat: 'cabin', desc: 'Peaceful coastal cabin at Kata Beach offering snorkeling access and golden sunset horizons.', addr: '5 Kata Rd, Karon, Phuket', imgSet: 4 },
  ];

  const facilities = ['wifi', 'swimming pool', 'gym', 'restaurant', 'free parking', 'ac', 'breakfast', 'laundry', 'rooftop', 'coworking space'];

  console.log('Seeding Stays...');
  const penginapanList: { id: string; kategoriDestinasiId: string }[] = [];

  for (let i = 0; i < penginapanData.length; i++) {
    const pd = penginapanData[i];
    const dest = destInstances[pd.dest];
    const category = katMap[pd.kat];
    const prefix = imgPrefix(dest.negara);
    const setNum = pd.imgSet;

    const images = [
      `/images/${prefix}_${setNum}_1.jpg`,
      `/images/${prefix}_${setNum}_2.jpg`,
      `/images/${prefix}_${setNum}_3.jpg`,
      `/images/${prefix}_${setNum}_4.jpg`,
    ];

    const hasChild = i % 2 === 0;

    const p = await prisma.penginapan.create({
      data: {
        userId: adminUser.id,
        title: pd.title,
        kategoriPenginapanId: category.id,
        kategoriDestinasiId: dest.id,
        address: pd.addr,
        description: pd.desc,
        umurPenginapan: 3 + (i % 8),
        rules: `1. Check-in at 2:00 PM, Check-out at 12:00 PM\n2. No smoking inside rooms\n3. Pets are not permitted\n4. Please observe quiet hours after 10:00 PM`,
        faq: `Q: Is breakfast included?\nA: Yes, complimentary daily breakfast is available.\nQ: Do you offer airport transfers?\nA: Yes, airport shuttle service is available for an extra fee.\nQ: Is Wi-Fi available?\nA: Yes, complimentary high-speed Wi-Fi is included.`,
        image: images,
        ratingRataRata: parseFloat((3.8 + (i % 12) * 0.1).toFixed(1)),
      },
    });

    // Room 1: Standard
    await prisma.kategoriKamar.create({
      data: {
        penginapanId: p.id,
        maxKasur: 1,
        maxAdult: 2,
        maxChild: hasChild ? 1 : 0,
        maxKamar: 1,
        harga: 300000 + i * 15000,
        hargaPerChild: hasChild ? 75000 + i * 5000 : 0,
      },
    });

    // Facilities (3 per stay, rotated)
    for (let j = 0; j < 3; j++) {
      await prisma.kategoriFasilitas.create({
        data: { penginapanId: p.id, nama: facilities[(i + j) % facilities.length] },
      });
    }

    penginapanList.push(p);
  }

  // ─── 6. Global Coupons (3, created by superadmin) ────────────────────────────
  console.log('Seeding Global Coupons...');
  const globalCoupons = [
    { code: 'SAVE10', discountPercent: 10 },
    { code: 'SAVE20', discountPercent: 20 },
    { code: 'SAVE30', discountPercent: 30 },
  ];

  for (const gc of globalCoupons) {
    await prisma.cupon.create({
      data: {
        penginapanId: null, // global — valid for all stays
        code: gc.code,
        discountPercent: gc.discountPercent,
        expiredAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // ─── 6b. Admin Coupons (6, each bound to 1 unique stay) ─────────────────────
  console.log('Seeding Admin Coupons...');
  const adminCouponTargets = [
    { idx: 2,  code: 'BANDUNG15', discountPercent: 15 },
    { idx: 5,  code: 'MALANG20',  discountPercent: 20 },
    { idx: 8,  code: 'LOMBOK10',  discountPercent: 10 },
    { idx: 11, code: 'SHIBUYA25', discountPercent: 25 },
    { idx: 16, code: 'GANGNAM20', discountPercent: 20 },
    { idx: 21, code: 'BANGKOK15', discountPercent: 15 },
  ];

  for (const ac of adminCouponTargets) {
    await prisma.cupon.create({
      data: {
        penginapanId: penginapanList[ac.idx].id,
        code: ac.code,
        discountPercent: ac.discountPercent,
        expiredAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // ─── 7. Bookings (trending Ubud/Bali) ────────────────────────────────────────
  console.log('Seeding Bookings...');
  const targetPenginapan = penginapanList[0]; // Ubud Tropical Villa
  const targetKamar = await prisma.kategoriKamar.findFirst({
    where: { penginapanId: targetPenginapan.id },
  });

  for (let i = 0; i < 8; i++) {
    await prisma.transaksiPenginapan.create({
      data: {
        userId: normalUser.id,
        penginapanId: targetPenginapan.id,
        kamarId: targetKamar!.id,
        checkIn: new Date(),
        checkOut: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        jumlahDewasa: 2,
        jumlahAnak: 0,
        totalHarga: Number(targetKamar!.harga) * 3,
      },
    });
  }

  console.log(`Seed completed!`);
  console.log(`   - 3 users: superadmin / admin / user (initial balance Rp 4,000,000)`);
  console.log(`   - ${penginapanList.length} stays across 25 areas`);
  console.log(`   - 3 global coupons: SAVE10, SAVE20, SAVE30`);
  console.log(`   - 6 admin coupons: BANDUNG15, MALANG20, LOMBOK10, SHIBUYA25, GANGNAM20, BANGKOK15`);
  console.log(`   - 8 trending bookings in Ubud, Bali`);
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
