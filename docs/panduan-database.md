# Panduan Menghubungkan Database

| | |
|---|---|
| **Tahap** | Tahap 3, Pengembangan dan Pengujian |
| **Dokumen terkait** | [Perancangan database dan backend](perancangan-database-dan-backend.md) |

Database memakai PostgreSQL di Supabase dan diakses lewat Prisma 7.

## 1. Buat proyek Supabase

1. Daftar atau masuk di <https://supabase.com>, lalu buat proyek baru.
2. Buat password database yang hanya berisi huruf dan angka, lalu simpan di tempat aman. Simbol seperti `@` atau `#` harus diubah dulu agar dapat dipakai di alamat koneksi.
3. Pilih region yang dekat, misalnya Singapore.

## 2. Isi file `.env`

1. Salin `.env.example` menjadi `.env` di folder proyek.
2. Di Supabase, klik **Connect**, lalu salin alamat untuk **Transaction pooler** (port 6543) ke `DATABASE_URL` dan **Session pooler** (port 5432) ke `DIRECT_URL`.
3. Ganti bagian password dengan password database, dan pertahankan `?sslmode=require&uselibpqcompat=true` di akhir kedua alamat.

File `.env` berisi password. Jangan di-commit atau dikirim ke siapa pun. File ini sudah diabaikan oleh Git.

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
3. Untuk tabel baru, tambahkan `ENABLE ROW LEVEL SECURITY` di migrasinya. Tanpa itu, tabel dapat dibaca lewat API publik Supabase.
4. Jalankan `npm run db:deploy`, lalu `npx prisma generate`.
