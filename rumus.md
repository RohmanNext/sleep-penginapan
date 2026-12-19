# Rumus Antarmuka

Panduan ringkas struktur **page** dan **selection** aplikasi **Sleep**.

## 1. Pola Global

### 1.1 Color Palette

- Latar: `#f5f0e8`, kartu: `#ffffff`
- Aksen:
  - `#ffcc00` (aktif / CTA)
  - `#e63b2e` (promo / hapus)
  - `#0055ff` (ikon / tautan)
- Border: `border-[3px] border-[#1a1a1a]`, sudut `rounded-2xl` / `rounded-3xl`
- Hard shadow: `4px` (kecil), `6px` (kartu), `8px` (hero)

### 1.2 Typography & Layout

- Font:
  - `Space Grotesk` (judul, navbar, tombol)
  - `Inter` (isi teks)
- Ketebalan: maksimal `font-semibold`
- Pemisah: *whitespace* (tanpa `<hr>`/`border-t`/`border-b` di luar pengecualian `rule.md`)
- Tinggi: tiap page memakai `min-h` agar tidak menyusut saat kosong
- Tombol: proporsional mobile, tablet, desktop
- Data: langsung dari Supabase PostgreSQL via Prisma

## 2. Public Pages

### 2.1 Home Page

url: `/`

- **Hero Selection**
  - Carousel penuh (`priority` slide 1, `lazy` slide lain)
  - **Destination Selection**: negara, provinsi, dan daerah dari Supabase
  - **Date Selection**: kalender check-in & check-out
  - **Guest Selection**: dewasa, anak, dan kamar
  - **Search Button**: navigasi ke `/explore`
- **Sponsor Selection**
  - Marquee horizontal *server-rendered* tanpa JS klien
- **Promo Selection**
  - Grid 3 kolom kupon global (`!penginapanId`)
  - Skeleton loading + tombol klaim salin kode (wajib login)
- **Top Countries Selection**
  - Grid 4 kolom negara dari destinasi Supabase
  - Overlay gelap lembut di atas gambar
- **Trending Selection**
  - Filter negara + carousel 4 kartu + kartu *See All*
  - Fetch paralel dengan `Promise.all`
- **Benefit Selection**
  - Grid 3 kartu ikon (Pricing, Easy, Support)
- **FAQ Selection**
  - Accordion tunggal tanpa tinggi tetap

### 2.2 Explore Page

url: `/explore`

- **Search Selection**: destination, date, dan guest selection sama seperti Home Page
- **Filter Selection**
  - Category selection
  - Country & province selection
  - Sort selection (harga / rating)
- **Property Selection**
  - Grid kartu foto, judul, lokasi, rating, harga/malam
  - Save button favorit
  - `NeoPagination`
- **Empty Selection**: pesan ringkas dengan tinggi minimum terjaga

### 2.3 Detail Page

url: `/explore/[id]`

- **Gallery Selection**: foto utama besar + thumbnail pendukung
- **Info Selection**
  - Judul, kategori, lokasi, rating rata-rata
  - Facility selection, deskripsi, rules, FAQ properti
- **Room Selection**
  - Kapasitas kasur, tamu, dan stok kamar
  - Harga dewasa, biaya anak, tombol pesan
- **Review Selection**
  - Daftar ulasan pengguna
  - Form tambah/edit/hapus khusus pemesan

### 2.4 Booking Page

url: `/explore/[id]/booking`

- **Summary Selection**: tanggal, malam, tamu, dan kamar
- **Coupon Selection**
  - Input kode kupon (global / khusus properti)
  - Sekali pakai per akun
- **Price Selection**
  - Subtotal kamar & anak
  - Pajak & biaya layanan `10%`
  - Diskon kupon dan total akhir
- **Payment Selection**: potong saldo transaksional di server

### 2.5 Coupon Page

url: `/cupon`

- **Coupon Selection**: grid kartu tiket bertakik (global & properti)
- **Claim Selection**
  - Badge persen diskon
  - Salin kode kupon (wajib login)
  - Tautan properti terkait

### 2.6 Report Page

url: `/report`

- **Form Selection**: subjek, email, kategori, dan deskripsi masalah
- **Status Selection**: *rate-limit* server + toast notifikasi

## 3. Dashboard Pages

### 3.1 Dashboard Page

url: `/dashboard`

- **Tab Selection**: dimuat dinamis (`ssr: false`)
- **Role Selection**
  - `user`: profile, balance, saved, riwayat
  - `admin`: tambah kelola properti & kupon properti
  - `superadmin`: kelola maksimal 3 kupon global

### 3.2 Balance Page

url: `/dashboard/balance`

- **Balance Selection**: nominal aktif + Top Up & Withdraw
- **History Selection**: daftar transaksi top-up & penarikan

### 3.3 Profile Page

url: `/dashboard/profile`

- **Avatar Selection**: unggah atau tampilkan foto profil
- **Form Selection**: nama, alamat, tanggal lahir, tombol simpan

### 3.4 Saved Page

url: `/dashboard/save-penginapan`

- **Saved Selection**: grid properti favorit + tombol hapus

### 3.5 Property Page

url: `/dashboard/kelola-penginapan`

- **Property Selection**: CRUD foto, kategori, destinasi, deskripsi, rules, FAQ
- **Room Selection**: fasilitas dan konfigurasi kamar (khusus `admin`)

### 3.6 Coupon Page

url: `/dashboard/kelola-kupon`

- **Global Selection**: maksimal 3 kupon (`superadmin`)
- **Host Selection**: kupon khusus properti milik `admin`

## 4. Auth Pages

### 4.1 Callback Page

url: `/oauth/callback`

- **Status Selection**: tukar `access_token` Supabase lalu redirect

### 4.2 Verify Page

url: `/verify-email`

- **Status Selection**: hasil verifikasi token email + tombol kembali ke `/`

### 4.3 Reset Page

url: `/reset-password`

- **Form Selection**: input sandi baru berbasis token email + toast
