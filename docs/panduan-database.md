# Panduan Menghubungkan Database

| | |
|---|---|
| **Tahap** | Tahap 3, Pengembangan dan Pengujian |
| **Dokumen terkait** | [Perancangan database dan backend](perancangan-database-dan-backend.md) |

Database memakai PostgreSQL di Neon, dibuat lewat Vercel, dan diakses dengan Prisma 7.

## 1. Buat database di Vercel

1. Buka proyek ShopHub di <https://vercel.com>, lalu pilih tab **Storage**.
2. Buat database baru dan pilih **Neon**.
3. Pilih region yang dekat, misalnya Singapore, dan paket gratis. Jangan aktifkan layanan **Auth**, karena login sudah dibuat di aplikasi.
4. Hubungkan database ke proyek ini. Vercel mengisi `DATABASE_URL` dan `DATABASE_URL_UNPOOLED` untuk situs live secara otomatis.
5. Jika ditawari login database memakai token (OIDC), jangan dipilih. Aplikasi ini memakai alamat koneksi dengan password.

## 2. Isi file `.env.local` di laptop

1. Di halaman database pada tab **Storage**, buka bagian **.env.local**, tampilkan isinya, lalu salin.
2. Buat file `.env.local` di folder proyek dan tempel isinya.
3. Pastikan ada `DATABASE_URL` dan `DATABASE_URL_UNPOOLED`. Contohnya ada di `.env.example`.

File `.env.local` berisi password database. Jangan di-commit atau dikirim ke siapa pun. File ini sudah diabaikan oleh Git.

## 3. Buat tabel dan impor data

Jalankan satu per satu di folder proyek:

```powershell
npm install
```

```powershell
npm run db:deploy
```

```powershell
npm run db:seed
```

Perintah terakhir seharusnya menampilkan: `Selesai: 24 kategori, 194 produk, 474 foto, 582 ulasan.` Jumlahnya bisa berbeda jika data DummyJSON berubah.

Impor hanya berjalan jika database masih kosong. Jika dijalankan lagi, tidak ada data yang diubah.

## 4. Jika skema diubah

1. Ubah `prisma/schema.prisma`.
2. Buat migrasi baru di folder `prisma/migrations`. Jangan mengubah migrasi yang sudah dijalankan.
3. Untuk tabel baru, tambahkan `ENABLE ROW LEVEL SECURITY` di migrasinya. Tujuannya agar tabel tetap tertutup jika Data API Neon diaktifkan.
4. Jalankan `npm run db:deploy`, lalu `npx prisma generate`.
