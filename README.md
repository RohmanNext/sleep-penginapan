# Proyek Sleep

Aplikasi pemesanan penginapan berbasis monorepo menggunakan Next.js (frontend), Express.js (backend), Prisma, Supabase, dan TurboRepo.

## Perintah Utama

### `npm run dev`

Menjalankan aplikasi dalam mode pengembangan.

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:7000/api](http://localhost:7000/api)

### `npm run serve`

Menjalankan aplikasi dalam mode produksi.

### `npm run db:deploy`

Menerapkan migrasi Prisma ke database produksi.

### `npm run test`

Menjalankan pengujian unit backend.

## Akun Demo

Semua akun demo memiliki saldo awal **Rp 4.000.000**.

- `superadmin@superadmin.com` — `superadmin123`
- `admin@admin.com` — `admin123`
- `user@user.com` — `user123`

## Data Seed

- **Superadmin** mengelola maksimal 3 kupon global (sekali pakai per akun).
- **Admin** mengelola data penginapan dan kupon khusus properti miliknya.
- **User** melakukan pencarian, penyimpanan favorit, ulasan, dan pemesanan.

## Integrasi Supabase

Konfigurasikan variabel lingkungan berikut secara lokal (`.env`) dan pada **Environment Variables** di dashboard Vercel.

### Kunci Publik

Kunci *publishable* aman digunakan di browser **hanya jika** Row Level Security (RLS) sudah diaktifkan pada seluruh tabel Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_1N-hGRJAr31fiHkPwIdKjQ_c0osjru1
```

### Kunci Rahasia

> **Peringatan Keamanan:** Kunci rahasia (`sb_secret_...` / `SUPABASE_SERVICE_ROLE_KEY`) **sengaja tidak ditampilkan di `README.md`** karena memberikan akses penuh ke seluruh data proyek Anda. Jika kunci tersebut sempat dibagikan di chat atau repositori publik, **segera rotasi (buat ulang)** di Supabase Dashboard (*Project Settings → API Keys*).

Simpan kunci rahasia **hanya** sebagai variabel lingkungan sisi server di Vercel atau file `.env` lokal yang tidak dilacak Git:

```env
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<ISI_DARI_SUPABASE_DASHBOARD_SERVER_ONLY>
SUPABASE_STORAGE_BUCKET=property-images
```

## Deploy Vercel

Atur variabel berikut di Vercel sebelum melakukan deploy:

```env
DATABASE_URL=postgresql://...pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
DIRECT_URL=postgresql://...supabase.co:5432/postgres
JWT_SECRET=<MINIMAL_32_KARAKTER_ACAK>
FE_URL=https://domain-anda.vercel.app
APP_URL=https://domain-anda.vercel.app
CORS_ORIGINS=https://domain-anda.vercel.app
ALLOWED_IMAGE_DOMAINS=lh3.googleusercontent.com,images.unsplash.com,PROJECT_REF.supabase.co
ADMIN_REPORT_EMAIL=admin@domain-anda.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<SMTP_USER>
SMTP_PASS=<SMTP_PASS>
SMTP_FROM="Sleep App" <noreply@domain-anda.com>
```

> Untuk menjalankan `prisma migrate deploy` dengan Supabase Transaction Pooler (port `6543`), tambahkan `directUrl = env("DIRECT_URL")` pada blok `datasource db` di `apps/api/prisma/schema.prisma` setelah variabel `DIRECT_URL` tersedia.

## OAuth Supabase

1. Aktifkan penyedia **Google** atau **GitHub** di Supabase Dashboard (*Authentication → Providers*).
2. Tambahkan URL callback berikut pada *Redirect URLs*:
   - `http://localhost:3000/oauth/callback`
   - `https://domain-anda.vercel.app/oauth/callback`
3. Frontend memanggil Supabase OAuth lalu menukar `access_token` ke endpoint backend `POST /api/auth/oauth` untuk verifikasi sisi server.

## Reset Database

```bash
cd apps/api
npx prisma migrate reset --force
node ../../scripts/download-assets.mjs
```

## Standar Repositori

### Commit Pesan

- Gunakan format [conventional commit](https://www.conventionalcommits.org/en/v1.0.0/).
- Gunakan metode **Squash and Merge** untuk setiap pull request ke branch utama.

### Penamaan Kode

- Patuhi konvensi REST API dan OOP pada seluruh lapisan backend (`services`, `controllers`, `routers`, `middleware`).
- Gunakan maksimal tiga kata untuk nama file, identifier logika, dan judul markdown.
- Gunakan Bahasa Indonesia untuk file `.md`, serta Bahasa Inggris untuk kode dan teks antarmuka web.
