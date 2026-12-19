# Frontend Sleep

Aplikasi antarmuka berbasis [Next.js](https://nextjs.org/) untuk platform pemesanan penginapan Sleep.

## Mulai Cepat

Jalankan server pengembangan dari root monorepo:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat aplikasi.

## Konfigurasi Lingkungan

Salin variabel publik Supabase berikut pada `.env.local` atau dashboard Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_1N-hGRJAr31fiHkPwIdKjQ_c0osjru1
```

Jangan pernah meletakkan kunci rahasia server (`SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `DATABASE_URL`) dengan awalan `NEXT_PUBLIC_`.

## Deploy Vercel

1. Hubungkan repositori ini ke [Vercel](https://vercel.com/new).
2. Atur seluruh variabel lingkungan frontend dan backend sesuai panduan pada `README.md` utama di root proyek.
3. Daftarkan `https://domain-anda.vercel.app/oauth/callback` pada daftar *Redirect URLs* Supabase.
