# Dokumen Kebutuhan Sistem ShopHub

| | |
|---|---|
| **Proyek** | ShopHub (Web-Produks) |
| **Tahap** | Tahap 1, Perencanaan dan Analisis Kebutuhan |
| **Tanggal** | 30 Desember 2026 |
| **Dokumen terkait** | [Perancangan database dan backend](perancangan-database-dan-backend.md), [ERD](erd-shophub.drawio), [UML](uml-shophub.drawio), [Wireframe](wireframe-shophub.drawio), [Rancangan visual](rancangan-visual.md), [Prototype](prototype-shophub.html) |

## 1. Latar belakang dan masalah

ShopHub adalah website katalog produk. Versi yang ada sudah dapat menampilkan, mencari, dan memfilter produk, tetapi belum dapat dipakai untuk berbelanja.

| No. | Masalah | Dampak |
|---|---|---|
| M1 | Data produk diambil dari API publik DummyJSON | Produk, harga, dan stok tidak dapat dikelola sendiri |
| M2 | Tombol keranjang dan wishlist belum berfungsi | Pengguna tidak dapat menyimpan atau memesan produk |
| M3 | Tidak ada akun pengguna | Keranjang dan riwayat pesanan tidak dapat disimpan per orang |
| M4 | Form kontak menampilkan pesan berhasil tanpa mengirim apa pun | Pesan pengunjung hilang |
| M5 | Tidak ada halaman admin | Pengelola tidak dapat mengubah produk atau memproses pesanan |

## 2. Tujuan

| No. | Tujuan | Ukuran keberhasilan | Menjawab |
|---|---|---|---|
| T1 | Memiliki database dan backend sendiri | Halaman produk tidak lagi mengambil data dari DummyJSON | M1 |
| T2 | Menyediakan alur belanja lengkap | Pelanggan dapat mencari produk sampai membuat pesanan | M2, M3 |
| T3 | Menyediakan pengelolaan toko | Admin dapat mengelola produk, pesanan, dan pesan | M1, M5 |
| T4 | Menyimpan pesan pengunjung | Pesan dari form kontak muncul di halaman admin | M4 |

## 3. Ruang lingkup

**Termasuk**

- Katalog, pencarian, filter kategori, dan detail produk
- Pendaftaran dan login
- Keranjang, wishlist, checkout, riwayat pesanan, dan ulasan
- Form kontak
- Halaman admin sederhana untuk produk, pesanan, dan pesan

**Tidak termasuk**

- Pembayaran sungguhan
- Penghitungan ongkos kirim dan pelacakan kurir
- Aplikasi mobile
- Banyak penjual dalam satu toko

## 4. Target pengguna

| Pengguna | Gambaran | Kebutuhan utama |
|---|---|---|
| Pengunjung | Orang yang membuka website tanpa login | Menemukan produk dan informasinya dengan cepat |
| Pelanggan | Pengunjung yang sudah memiliki akun | Menyimpan produk, memesan, dan melihat riwayat |
| Admin | Pengelola toko | Memperbarui produk, memproses pesanan, dan membaca pesan |

Gambaran pengguna ini adalah asumsi awal dan belum didasarkan pada wawancara atau survei.

## 5. Kebutuhan fungsional

Prioritas **Wajib** harus selesai agar tujuan tercapai. Prioritas **Tambahan** dikerjakan jika waktu cukup.

Status menggambarkan aplikasi per 30 Desember 2026. **Selesai (lokal)** berarti fungsinya sudah berjalan dan diuji dengan database lokal, tetapi belum dipasang di situs online.

| Kode | Kebutuhan | Pengguna | Prioritas | Status |
|---|---|---|---|---|
| KF-01 | Sistem menampilkan daftar produk secara bertahap | Pengunjung | Wajib | Selesai (lokal) |
| KF-02 | Sistem menyediakan pencarian dan filter kategori yang dapat dipakai bersamaan | Pengunjung | Wajib | Selesai (lokal) |
| KF-03 | Sistem menampilkan detail, galeri foto, harga diskon, stok, dan ulasan produk | Pengunjung | Wajib | Selesai (lokal) |
| KF-04 | Pengunjung dapat mengirim pesan kontak yang tersimpan di database | Pengunjung | Wajib | Selesai (lokal) |
| KF-05 | Pengunjung dapat mendaftar akun | Pengunjung | Wajib | Selesai (lokal) |
| KF-06 | Pengguna dapat masuk dan keluar | Pelanggan, Admin | Wajib | Selesai (lokal) |
| KF-07 | Pelanggan dapat menambah, mengubah jumlah, dan menghapus produk di keranjang | Pelanggan | Wajib | Selesai (lokal) |
| KF-08 | Pelanggan dapat menyimpan dan menghapus produk favorit | Pelanggan | Tambahan | Selesai (lokal) |
| KF-09 | Pelanggan dapat melakukan checkout dengan data penerima | Pelanggan | Wajib | Selesai (lokal) |
| KF-10 | Sistem memeriksa stok dan menghitung ulang harga saat checkout | Pelanggan | Wajib | Selesai (lokal) |
| KF-11 | Pelanggan dapat melihat riwayat dan detail pesanannya sendiri | Pelanggan | Wajib | Selesai (lokal) |
| KF-12 | Pelanggan dapat menulis ulasan dengan rating 1 sampai 5 | Pelanggan | Tambahan | Selesai (lokal) |
| KF-13 | Admin dapat menambah, mengubah, dan menonaktifkan produk | Admin | Wajib | Selesai (lokal) |
| KF-14 | Admin dapat melihat pesanan dan mengubah statusnya | Admin | Wajib | Selesai (lokal) |
| KF-15 | Admin dapat membaca pesan kontak dan menandainya selesai | Admin | Wajib | Selesai (lokal) |

## 6. Kebutuhan nonfungsional

Angka di bawah adalah target, bukan hasil pengukuran.

| Kode | Aspek | Kebutuhan | Cara memeriksa |
|---|---|---|---|
| KNF-01 | Kinerja | Halaman utama dan katalog menampilkan konten utama dalam 3 detik | Lighthouse pada situs yang sudah online |
| KNF-02 | Keamanan | Password hanya disimpan sebagai hash, tidak dalam bentuk asli | Pemeriksaan isi database |
| KNF-03 | Keamanan | Hak akses diperiksa di server; pelanggan tidak dapat membuka pesanan orang lain atau halaman admin | Uji akses dengan akun berbeda |
| KNF-04 | Keamanan | Semua input divalidasi di server, dan kiriman form kontak dibatasi | Uji input tidak valid dan kiriman berulang |
| KNF-05 | Keandalan | Checkout yang gagal tidak menyisakan pesanan atau perubahan stok | Uji checkout dengan stok tidak cukup |
| KNF-06 | Tampilan | Dapat dipakai pada lebar layar 375, 768, dan 1280 piksel | Uji tampilan di browser |
| KNF-07 | Kemudahan | Setiap kesalahan menampilkan pesan yang jelas | Uji setiap form dan saat koneksi terputus |
| KNF-08 | Kompatibilitas | Berjalan di Chrome, Edge, dan Firefox versi terbaru | Uji alur utama di tiap browser |
| KNF-09 | Pemeliharaan | Lint, pengujian, dan build lolos sebelum rilis | Hasil perintah sebelum deploy |
| KNF-10 | Pemulihan data | Database dicadangkan minimal seminggu sekali | File cadangan dan uji pemulihan |

## 7. Spesifikasi sistem

| Bagian | Spesifikasi |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Next.js Route Handlers |
| Database | PostgreSQL di Neon, diakses lewat Prisma |
| Login | Dibuat di aplikasi: hash scrypt dan cookie sesi |
| Hosting | Vercel |
| Data awal | Diimpor satu kali dari DummyJSON, sekitar 194 produk |
| Perangkat pengguna | Browser modern dan koneksi internet |

Aplikasi sudah berjalan di database lokal; Neon dipakai saat dipasang online. Rinciannya ada di [dokumen perancangan](perancangan-database-dan-backend.md).

## 8. Jadwal pelaksanaan

Jadwal mengikuti pembagian empat minggu pada ketentuan proyek.

| Minggu | Tahap | Kegiatan | Hasil |
|---|---|---|---|
| 1 | Perencanaan dan Analisis | Masalah, tujuan, ruang lingkup, kebutuhan, dan jadwal | Dokumen kebutuhan sistem |
| 2 | Perancangan Sistem | Arsitektur, ERD, UML, rancangan UI/UX, wireframe, dan prototype | Desain sistem dan prototype |
| 3 | Pengembangan dan Pengujian | Database, backend, login, keranjang, checkout, admin, pengujian, dan perbaikan bug | Aplikasi yang telah diuji |
| 4 | Implementasi dan Pemeliharaan | Deployment, konfigurasi database, evaluasi, monitoring, dan backup | Website online dan terdokumentasi |

```mermaid
gantt
  title Jadwal proyek ShopHub (hari ke-1 sampai ke-28)
  dateFormat YYYY-MM-DD
  axisFormat Hari %j
  tickInterval 7day
  section Minggu 1
  Perencanaan dan analisis      :a, 2026-01-01, 7d
  section Minggu 2
  Perancangan sistem            :b, after a, 7d
  section Minggu 3
  Pengembangan dan pengujian    :c, after b, 7d
  section Minggu 4
  Implementasi dan pemeliharaan :d, after c, 7d
```

### Urutan kerja minggu 3

| Hari | Pekerjaan | Kebutuhan |
|---|---|---|
| 1 | Membuat database dan mengimpor data awal | T1 |
| 2 | API produk dan kategori, form kontak | KF-01 sampai KF-04 |
| 3 | Pendaftaran dan login | KF-05, KF-06 |
| 4 | Keranjang dan checkout | KF-07, KF-09, KF-10 |
| 5 | Riwayat pesanan dan halaman admin | KF-11, KF-13 sampai KF-15 |
| 6 | Pengujian dan perbaikan bug | Semua kebutuhan wajib |
| 7 | Cadangan waktu atau fitur tambahan | KF-08, KF-12 |

### Kemajuan per 30 Desember 2026

| Tahap | Kemajuan |
|---|---|
| 1 | Dokumen kebutuhan selesai disusun dan menunggu persetujuan |
| 2 | Selesai: arsitektur, ERD, UML, rancangan visual, wireframe, dan prototype |
| 3 | Semua fitur KF-01 sampai KF-15 selesai dan diuji dengan database lokal; lihat [hasil pengujian](../testing.md) |
| 4 | Versi katalog sudah online di Vercel; konfigurasi database, evaluasi, monitoring, dan backup belum |

## 9. Risiko

| Risiko | Penanganan |
|---|---|
| Pengembangan padat dalam satu minggu | Kerjakan kebutuhan wajib lebih dulu; wishlist dan ulasan terakhir |
| Database yang diwajibkan dosen berbeda | Pastikan sebelum minggu 3 dimulai |
| Batas paket gratis hosting atau database | Periksa batasnya sebelum membuat akun |
| Data DummyJSON tidak lengkap, misalnya tanpa brand | Kolom terkait dibuat opsional |

## 10. Yang perlu dipastikan

- **Durasi proyek.** Ketentuan menyebut "12 minggu", tetapi tabelnya berjumlah 4 minggu. Dokumen ini memakai 4 minggu.
- **Tanggal mulai dan pembagian tugas anggota.** Keduanya belum ditentukan, sehingga jadwal memakai urutan minggu.
- **Kewajiban memakai database tertentu.**
