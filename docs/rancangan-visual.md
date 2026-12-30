# Rancangan Visual ShopHub

| | |
|---|---|
| **Proyek** | ShopHub (Web-Produks) |
| **Tahap** | Tahap 2, Perancangan Sistem (UI/UX) |
| **Tanggal** | 30 Desember 2026 |
| **Dokumen terkait** | [Dokumen kebutuhan sistem](dokumen-kebutuhan-sistem.md), [Wireframe](wireframe-shophub.drawio), [Prototype](prototype-shophub.html) |

Dokumen ini mencatat gaya yang sudah ada di kode dan melengkapinya untuk halaman baru. Setiap bagian menandai mana yang **sudah ada** dan mana yang **usulan**. Usulan belum diterapkan di aplikasi, kecuali jika disebutkan.

## 1. Prinsip

1. **Netral.** Warna antarmuka hitam, putih, dan abu-abu, sehingga foto produk paling menonjol.
2. **Satu aksi utama.** Setiap bagian halaman hanya memiliki satu tombol gelap.
3. **Warna untuk arti.** Merah, hijau, kuning, dan biru hanya dipakai untuk status, dan selalu disertai teks.
4. **Mobile lebih dulu.** Tata letak disusun dari layar 375 piksel ke atas.

## 2. Warna

![Palet warna ShopHub](palet-warna.svg)

### 2.1 Warna dasar (sudah ada)

Didefinisikan di `src/app/globals.css`. Nilai hex adalah hasil konversi dari `oklch` yang tampil di browser. Warna `border` mode gelap memakai transparansi, sehingga hex-nya berlaku di atas `background`.

| Token | Mode terang | Mode gelap | Kegunaan |
|---|---|---|---|
| `background` | `#ffffff` | `#0a0a0a` | Latar halaman |
| `foreground` | `#0a0a0a` | `#fafafa` | Teks utama |
| `card` | `#ffffff` | `#171717` | Latar kartu |
| `primary` | `#171717` | `#e5e5e5` | Tombol utama dan harga |
| `primary-foreground` | `#fafafa` | `#171717` | Teks di atas `primary` |
| `secondary`, `muted`, `accent` | `#f5f5f5` | `#262626` | Latar lembut dan hover |
| `muted-foreground` | `#666666` | `#a1a1a1` | Teks pendukung |
| `border` | `#e5e5e5` | `#222323` | Garis pemisah |
| `input` | `#8a8a8a` | `#737373` | Garis kolom isian |
| `ring` | `#737373` | `#737373` | Penanda fokus |
| `destructive` | `#e7000b` | `#ff6467` | Kesalahan dan hapus |

Bintang rating memakai `#d97706` di mode terang dan `#ffb900` (`amber-400`) di mode gelap.

### 2.2 Warna status (usulan)

Dipakai untuk status pesanan, stok, dan pesan kontak. Warna **Bahaya sudah dipakai** di badge diskon dan stok; warna lainnya masih usulan.

| Arti | Teks / latar terang | Kontras | Teks / latar gelap | Kontras | Dipakai untuk |
|---|---|---|---|---|---|
| Netral | `#0a0a0a` / `#f5f5f5` | 18,15 | `#fafafa` / `#262626` | 14,49 | Dibatalkan, produk nonaktif |
| Peringatan | `#92400e` / `#fef3c7` | 6,36 | `#fcd34d` / `#78350f` | 6,29 | Menunggu, stok sedikit, pesan baru |
| Informasi | `#1e40af` / `#dbeafe` | 7,14 | `#93c5fd` / `#1e3a8a` | 5,74 | Diproses, dikirim |
| Berhasil | `#166534` / `#dcfce7` | 6,49 | `#86efac` / `#14532d` | 6,48 | Selesai, stok tersedia, pesan tertangani |
| Bahaya | `#b91c1c` / `#fee2e2` | 5,29 | `#fca5a5` / `#7f1d1d` | 5,27 | Stok habis, kesalahan |

### 2.3 Kontras

Target: minimal 4,5 : 1 untuk teks biasa, dan 3 : 1 untuk ikon, garis kolom isian, serta penanda fokus (WCAG 2.1 tingkat AA).

Semua pasangan berikut sudah memenuhi target. Kontras diuji di browser pada halaman Beranda, Katalog, Detail Produk, Kontak, dan Tentang, pada 30 Desember 2026.

| Pasangan warna | Terang, sebelum | Terang, sekarang | Gelap, sebelum | Gelap, sekarang |
|---|---|---|---|---|
| Teks utama di `background` | 19,80 | 19,80 | 18,97 | 18,97 |
| Teks tombol utama | 17,18 | 17,18 | 14,23 | 14,23 |
| Teks pendukung di `background` | 4,74 | 5,74 | 7,66 | 7,66 |
| Teks pendukung di `muted` | **4,35** | 5,27 | 5,86 | 5,86 |
| Badge diskon | **4,01** | 5,30 | **3,90** | 5,27 |
| Garis kolom isian | **1,26** | 3,45 | **1,48** | 4,18 |
| Penanda fokus | **2,58** | 4,74 | 4,18 | 4,18 |
| Bintang rating di kartu | **1,67** | 3,19 | 10,41 | 10,41 |
| Pesan kesalahan di katalog | **4,36** | 5,92 | 6,57 | 6,57 |

Angka tebal tidak memenuhi target. Perubahan yang diterapkan:

- `muted-foreground`, `input`, dan `ring` diganti di `src/app/globals.css`. Garis fokus pada tautan tidak lagi transparan.
- Badge diskon memakai warna status Bahaya dengan latar solid, sehingga kontrasnya tetap sama di atas foto.
- Banner "New Arrivals" di beranda memakai latar abu-abu muda. Sebelumnya warna latarnya sama dengan warna teksnya. Kontras teksnya sekarang minimal 4,56.

## 3. Huruf

| Peran | Huruf | Status |
|---|---|---|
| Teks dan judul | Geist | Sudah ada |
| Kode dan SKU | Geist Mono | Sudah ada |

Kedua huruf dimuat di `src/app/layout.tsx` dan dihubungkan ke tema lewat `--font-sans`, `--font-heading`, dan `--font-mono` di `src/app/globals.css`.

### Ukuran (sudah ada)

| Peran | Mobile | Desktop | Ketebalan |
|---|---|---|---|
| Judul beranda | 36 px | 60 px | 700 |
| Judul halaman | 30 px | 36 px | 700 |
| Judul bagian | 24 px | 30 px | 700 |
| Nama produk di kartu | 16 px | 16 px | 600 |
| Teks pembuka beranda | 18 px | 18 px | 400 |
| Teks isi dan tombol | 14 px | 14 px | 400 atau 500 |
| Label dan keterangan | 12 px | 12 px | 400 atau 500 |

Teks tidak boleh lebih kecil dari 12 px. Kolom isian memakai 16 px di mobile dan 14 px di desktop.

## 4. Tata letak

| Bagian | Aturan | Status |
|---|---|---|
| Tepi halaman | 16 px di mobile, 24 px mulai 768 px | Sudah ada |
| Titik perubahan | 640, 768, dan 1024 px | Sudah ada |
| Kartu produk | 2 kolom, 3 kolom mulai 768 px, 4 kolom mulai 1024 px | Sudah ada |
| Kartu produk di Katalog | 2 kolom, lalu 3 kolom mulai 1024 px di samping filter | Usulan |
| Jarak antarkartu | 16 px di mobile, 24 px mulai 768 px | Sudah ada |
| Jarak antarbagian beranda | 64 px di mobile, 96 px di desktop | Sudah ada |
| Kelipatan jarak | 4 px | Sudah ada |

**Sudut membulat (sudah ada):** kolom isian dan tombol standar 10 px, kartu 14 px, banner 18 px, tombol ajakan utama dan badge berbentuk pil.

## 5. Komponen

### 5.1 Sudah ada

Tersedia di `src/components/ui`, berbasis shadcn/ui.

| Komponen | Varian | Aturan pakai |
|---|---|---|
| Button | `default` | Aksi utama, misalnya "Checkout" |
| | `outline`, `secondary` | Aksi kedua, misalnya "Lanjut belanja" |
| | `ghost` | Tombol ikon di navbar |
| | `destructive` | Menghapus atau membatalkan |
| Badge | `secondary`, `outline`, `destructive` | Kategori, stok, dan diskon |
| Card | `default`, `sm` | Produk dan ringkasan |
| Input, Textarea | | Semua kolom isian, selalu dengan label di atasnya |
| Select | | Kategori dan status di halaman admin |
| Dialog | | Konfirmasi sebelum menghapus atau membatalkan pesanan |
| Sheet, Tabs, Avatar, Separator | | Panel samping, tab, foto profil, garis pemisah |

Ikon memakai Lucide, berukuran 16 px di dalam tombol dan 20 px di navbar.

### 5.2 Perlu dibuat (usulan)

| Komponen | Halaman | Isi dan perilaku |
|---|---|---|
| Pengatur jumlah | Detail, Keranjang | Tombol − dan +; berhenti di minimal pembelian dan jumlah stok |
| Baris keranjang | Keranjang | Foto, nama, harga, jumlah, subtotal, dan hapus |
| Ringkasan pesanan | Keranjang, Checkout | Jumlah barang, total, dan satu tombol utama |
| Badge status | Riwayat, Admin | Warna status di bagian 2.2 dengan teks |
| Tahapan pesanan | Riwayat | Menunggu, Diproses, Dikirim, Selesai |
| Pilihan rating | Detail | 5 bintang yang dapat dipilih dengan keyboard |
| Tabel admin | Admin | Judul kolom dan pencarian; dapat digeser di layar kecil |
| Menu samping admin | Admin | Produk, Pesanan, Pesan, dan Keluar |
| Tampilan kosong | Keranjang, Wishlist, Riwayat | Pesan singkat dan satu tombol |

### 5.3 Keadaan komponen

| Keadaan | Tampilan | Status |
|---|---|---|
| Hover | Latar sedikit berubah; kartu produk naik 6 px | Sudah ada |
| Fokus keyboard | Garis penanda 3 px dengan warna `ring` | Sudah ada |
| Nonaktif | Transparansi 50% dan tidak dapat diklik | Sudah ada |
| Memuat | Kerangka abu-abu di katalog, ikon berputar di "Load More" | Sudah ada |
| Kesalahan isian | Garis merah, dengan pesan di bawah kolom | Garis sudah ada, pesan masih usulan |
| Berhasil | Pesan singkat di tempat aksi dilakukan | Usulan |

## 6. Animasi

| Bagian | Aturan | Status |
|---|---|---|
| Elemen muncul saat digulir | 0,5 detik, satu kali | Sudah ada |
| Hover foto produk | 0,5 detik | Sudah ada |
| Halaman keranjang, checkout, dan admin | Tanpa animasi muncul agar cepat dipakai | Usulan |
| Pengaturan "kurangi gerakan" di perangkat | Animasi dimatikan | Usulan, belum didukung |

## 7. Aksesibilitas

- Setiap tombol ikon memiliki `aria-label`.
- Status tidak hanya dibedakan dengan warna, tetapi juga dengan teks.
- Semua fungsi dapat dipakai dengan keyboard dan fokusnya terlihat.
- Tombol di mobile minimal 44 x 44 px (usulan; tombol standar saat ini 32 px).

## 8. Yang perlu diputuskan

- **Bahasa antarmuka.** Aplikasi sebagian besar berbahasa Inggris, sedangkan wireframe berbahasa Indonesia. Usulan: seluruhnya bahasa Indonesia, sesuai target pengguna.
- **Mata uang.** Harga masih dalam dolar karena berasal dari DummyJSON.
- **Warna merek.** Rancangan ini tetap netral. Jika ingin warna khas, cukup ganti `primary` dan `primary-foreground`, lalu periksa kontrasnya.
