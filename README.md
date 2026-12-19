# Proyek Sleep

Aplikasi pemesanan penginapan monorepo berbasis Next.js (`apps/web`), Express.js (`apps/api`), Prisma, Supabase, dan TurboRepo.

## 1. Dokumen Terkait 

- `rule.md` — aturan kode, tipografi, dan batasan proyek
- `rumus.md` — rumus dan pola UI tiap halaman

## 2. Perintah Utama

- **Pengembangan**
  - `npm run dev` — jalankan frontend (`http://localhost:3000`) dan API (`http://localhost:7000/api`)
- **Produksi & Cek**
  - `npm run serve` — jalankan mode produksi
  - `npm run lint` — periksa kualitas kode frontend
- **Database Prisma**
  - `npx prisma generate --schema=apps/api/prisma/schema.prisma` — generate Prisma Client
  - `npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma` — jalankan migrasi produksi

## 3. Akun Demo

Semua akun seed memiliki saldo awal **Rp 4.000.000**:

- `superadmin@superadmin.com` — `superadmin123`
  - Mengelola maksimal 3 kupon global
- `admin@admin.com` — `admin123`
  - Mengelola properti dan kupon miliknya
- `user@user.com` — `user123`
  - Mencari, menyimpan favorit, mengulas, dan memesan

File seed tetap tersedia di `apps/api/prisma/seed.ts`.

## 4. Konfigurasi Env

Simpan nilai asli **hanya** di `.env` lokal atau **Environment Variables** Vercel:

### 4.1 API `apps/api/.env`

```env
DATABASE_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres 
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
JWT_SECRET=your_jwt_secret_min_16_chars 
```

### 4.2 Web `apps/web/.env`

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 5. OAuth Supabase

- Buka Supabase Dashboard → *Authentication → Providers*
- Aktifkan **Google** atau **GitHub**
- Tambahkan *Redirect URLs*:
  - `http://localhost:3000/oauth/callback`
  - `https://domain-anda.vercel.app/oauth/callback`

## 6. Reset Database

- Masuk folder API: `cd apps/api`
- Reset migrasi: `npx prisma migrate reset --force`

## 7. Standar Repositori

- **Git**: gunakan *conventional commit* dan **Squash and Merge**
  - Folder `.aistudio` sudah diabaikan lewat `.gitignore` dan `.vercelignore`
- **Konvensi**: lihat `rule.md` untuk aturan 3 kata, batas baris, dan bahasa
