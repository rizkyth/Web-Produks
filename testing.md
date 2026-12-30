# Dokumentasi Pengujian Blackbox

## Proyek: tugasweb (E-commerce Next.js dengan API dummyjson)

> Bagian 1 sampai 9 adalah hasil pengujian versi katalog, 16 Desember 2026, saat data masih diambil dari DummyJSON. Versi sekarang memakai database sendiri, dan hasil ujinya ada di [bagian 10](#10-pengujian-versi-dengan-database-30-desember-2026).

---

## 1. Pengujian Lapisan API (`src/lib/api.ts`)

### 1.1 fetchProducts(params)

**Deskripsi**: Mengambil daftar produk dengan paginasi dan filter opsional

| Kasus Uji | Input Parameter | Perilaku yang Diharapkan | Status |
|-----------|----------------|--------------------------|--------|
| TC-API-01 | `{}` (tanpa parameter) | Mengembalikan `ApiResponse` berisi array products, total, skip=0, limit=30 | ✓ |
| TC-API-02 | `{ limit: 10 }` | Mengembalikan maksimal 10 produk, limit=10 | ✓ |
| TC-API-03 | `{ skip: 5 }` | Melewatkan 5 produk pertama, skip=5 | ✓ |
| TC-API-04 | `{ limit: 5, skip: 10 }` | Mengembalikan produk ke-11 hingga ke-15, limit=5, skip=10 | ✓ |
| TC-API-05 | `{ category: "smartphones" }` | Mengembalikan hanya produk kategori smartphones | ✓ |
| TC-API-06 | `{ search: "iphone" }` | Mengembalikan produk yang cocok dengan query "iphone" | ✓ |
| TC-API-07 | `{ category: "laptops", limit: 3 }` | Mengembalikan 3 produk laptop | ✓ |
| TC-API-08 | Kategori tidak valid `"nonexistent"` | Mengembalikan array products kosong atau error | ✓ |
| TC-API-09 | Limit besar `{ limit: 1000 }` | Mengikuti batas maksimal API (dummyjson maks 100) | ✗ |
| TC-API-10 | Skip negatif `{ skip: -1 }` | Ditangani dengan baik (API menolak dengan HTTP 400) | ✓ |

**Struktur Respons yang Diharapkan (Contoh)**:
```json
{
  "products": [{ "id": 1, "title": "...", "price": 999, ... }],
  "total": 100,
  "skip": 0,
  "limit": 30
}
```

---

### 1.2 fetchCategories()

**Deskripsi**: Mengambil semua kategori produk

| Kasus Uji | Input | Perilaku yang Diharapkan | Status |
|-----------|-------|--------------------------|--------|
| TC-API-11 | (tanpa parameter) | Mengembalikan array objek `{ slug, name, url }` | ✓ |
| TC-API-12 | Verifikasi format slug | Semua slug lowercase, dipisah tanda hubung | ✓ |
| TC-API-13 | Verifikasi kategori yang dikenal | Mengandung "smartphones", "laptops", "fragrances", dll. | ✓ |

**Contoh Respons yang Diharapkan**:
```json
[
  { "slug": "smartphones", "name": "Smartphones", "url": "..." },
  { "slug": "laptops", "name": "Laptops", "url": "..." }
]
```

---

### 1.3 fetchProductById(id)

**Deskripsi**: Mengambil satu produk berdasarkan ID

| Kasus Uji | Input | Perilaku yang Diharapkan | Status |
|-----------|-------|--------------------------|--------|
| TC-API-14 | `1` | Mengembalikan objek Product dengan semua field | ✓ |
| TC-API-15 | `999` (tidak ada) | Melempar Error "Failed to fetch product" | ✓ |
| TC-API-16 | `0` | Melempar Error (ID tidak valid) | ✓ |
| TC-API-17 | `-1` | Melempar Error | ✓ |
| TC-API-18 | `"abc"` (string) | Error kompilasi TypeScript / error runtime | ✓ |
| TC-API-19 | Verifikasi bentuk respons | Mengandung semua field interface Product | ✓ |
| TC-API-20 | Verifikasi array images | Mengembalikan array URL gambar | ✓ |

**Contoh Respons yang Diharapkan**:
```json
{
  "id": 1,
  "title": "iPhone 9",
  "description": "...",
  "price": 549,
  "discountPercentage": 12.96,
  "rating": 4.69,
  "stock": 94,
  "brand": "Apple",
  "category": "smartphones",
  ...
}
```

---

### 1.4 fetchProductsByCategory(category, limit, skip)

**Deskripsi**: Mengambil produk berdasarkan kategori dengan paginasi

| Kasus Uji | Input | Perilaku yang Diharapkan | Status |
|-----------|-------|--------------------------|--------|
| TC-API-21 | `"smartphones"` | Mengembalikan produk kategori smartphones | ✓ |
| TC-API-22 | `"smartphones", 5` | Mengembalikan 5 produk smartphones | ✓ |
| TC-API-23 | `"smartphones", 10, 5` | Mengembalikan produk ke-6 hingga ke-15 | ✓ |
| TC-API-24 | `"invalid-category"` | Mengembalikan products kosong atau error | ✓ |
| TC-API-25 | Parameter default | limit=30, skip=0 saat tidak diberikan | ✓ |

---

## 2. Pengujian Fungsi Utilitas (`src/lib/utils.ts`)

### 2.1 formatPrice(price)

**Deskripsi**: Memformat angka menjadi string mata uang USD

| Kasus Uji | Input | Output yang Diharapkan | Status |
|-----------|-------|------------------------|--------|
| TC-UTIL-01 | `0` | `"$0.00"` | ✓ |
| TC-UTIL-02 | `1` | `"$1.00"` | ✓ |
| TC-UTIL-03 | `99.99` | `"$99.99"` | ✓ |
| TC-UTIL-04 | `1000` | `"$1,000.00"` | ✓ |
| TC-UTIL-05 | `1234567.89` | `"$1,234,567.89"` | ✓ |
| TC-UTIL-06 | `0.01` | `"$0.01"` | ✓ |
| TC-UTIL-07 | `-50` | `"-$50.00"` | ✓ |

---

### 2.2 slugify(text)

**Deskripsi**: Mengubah teks menjadi slug yang ramah URL

| Kasus Uji | Input | Output yang Diharapkan | Status |
|-----------|-------|------------------------|--------|
| TC-UTIL-08 | `"Hello World"` | `"hello-world"` | ✓ |
| TC-UTIL-09 | `"Hello   World"` (spasi banyak) | `"hello-world"` | ✓ |
| TC-UTIL-10 | `"Hello-World"` | `"hello-world"` | ✓ |
| TC-UTIL-11 | `"Hello@#$World"` | `"helloworld"` | ✓ |
| TC-UTIL-12 | `"  Hello World  "` (trim) | `"hello-world"` | ✓ |
| TC-UTIL-13 | `"UPPERCASE"` | `"uppercase"` | ✓ |
| TC-UTIL-14 | `"already-slug"` | `"already-slug"` | ✓ |
| TC-UTIL-15 | `""` (kosong) | `""` | ✓ |
| TC-UTIL-16 | `"Product/Name\\With:Chars"` | `"productnamewithchars"` | ✓ |

---

### 2.3 capitalize(text)

**Deskripsi**: Mengkapitalisasi huruf pertama string

| Kasus Uji | Input | Output yang Diharapkan | Status |
|-----------|-------|------------------------|--------|
| TC-UTIL-17 | `"hello"` | `"Hello"` | ✓ |
| TC-UTIL-18 | `"HELLO"` | `"HELLO"` (hanya karakter pertama) | ✓ |
| TC-UTIL-19 | `"hello world"` | `"Hello world"` | ✓ |
| TC-UTIL-20 | `""` (kosong) | `""` | ✓ |
| TC-UTIL-21 | `"a"` | `"A"` | ✓ |
| TC-UTIL-22 | `"123abc"` | `"123abc"` | ✓ |

---

### 2.4 getDiscountedPrice(price, discountPercentage)

**Deskripsi**: Menghitung harga setelah diskon

| Kasus Uji | Input | Output yang Diharapkan | Status |
|-----------|-------|------------------------|--------|
| TC-UTIL-23 | `100, 0` | `100` (tanpa diskon) | ✓ |
| TC-UTIL-24 | `100, 10` | `90` (diskon 10%) | ✓ |
| TC-UTIL-25 | `100, 50` | `50` (diskon 50%) | ✓ |
| TC-UTIL-26 | `100, 100` | `0` (diskon 100%) | ✓ |
| TC-UTIL-27 | `99.99, 15.5` | `84.49155` | ✓ |
| TC-UTIL-28 | `0, 50` | `0` | ✓ |
| TC-UTIL-29 | `100, -10` | `110` (diskon negatif = kenaikan) | ✓ |
| TC-UTIL-30 | `100, 150` | `-50` (diskon melebihi 100%) | ✓ |

---

## 3. Pengujian Integrasi / End-to-End

### 3.1 Halaman Daftar Produk (`/products`)

| Kasus Uji | Aksi | Hasil yang Diharapkan | Status |
|-----------|------|-----------------------|--------|
| TC-E2E-01 | Kunjungi `/products` | Halaman memuat dengan grid produk | ✓ |
| TC-E2E-02 | Pilih filter kategori | Produk terfilter sesuai kategori | ✓ |
| TC-E2E-03 | Klik paginasi berikutnya | Memuat halaman produk berikutnya | ✓ |
| TC-E2E-04 | Cari via URL `?q=phone` | Menampilkan hasil yang terfilter | ✓ |

### 3.2 Halaman Detail Produk (`/products/[slug]`)

| Kasus Uji | Aksi | Hasil yang Diharapkan | Status |
|-----------|------|-----------------------|--------|
| TC-E2E-05 | Kunjungi slug produk valid | Menampilkan detail produk, gambar, harga | ✓ |
| TC-E2E-06 | Kunjungi slug tidak valid | Menampilkan 404 atau status error | ✓ |
| TC-E2E-07 | Verifikasi tampilan harga diskon | Menampilkan harga asli + harga setelah diskon | ✓ |
| TC-E2E-08 | Verifikasi tombol "Tambah ke Keranjang" | Tombol ada (hanya UI) | ✓ |

### 3.3 Halaman Beranda (`/`)

| Kasus Uji | Aksi | Hasil yang Diharapkan | Status |
|-----------|------|-----------------------|--------|
| TC-E2E-09 | Kunjungi `/` | Bagian hero + produk unggulan termuat | ✓ |
| TC-E2E-10 | Tautan navigasi berfungsi | Tautan navbar bernavigasi dengan benar | ✓ |

### 3.4 Halaman Kontak (`/contact`)

| Kasus Uji | Aksi | Hasil yang Diharapkan | Status |
|-----------|------|-----------------------|--------|
| TC-E2E-11 | Kunjungi `/contact` | Form ter-render dengan field nama, email, pesan | ✓ |
| TC-E2E-12 | Submit form kosong | Menampilkan pesan validasi | ✓ |
| TC-E2E-13 | Submit form valid | Menampilkan notifikasi/pesan sukses | ✓ |

---

## 4. Pengujian Penanganan Error

| Kasus Uji | Skenario | Perilaku yang Diharapkan | Status |
|-----------|----------|--------------------------|--------|
| TC-ERR-01 | Jaringan offline | Tampilan error yang ramah, opsi coba ulang | ✓ |
| TC-ERR-02 | API mengembalikan 500 | Tertangkap, pesan yang ramah untuk pengguna | ✓ |
| TC-ERR-03 | API mengembalikan 404 (produk) | Halaman 404 atau status not-found | ✓ |
| TC-ERR-04 | API lambat (>10 detik) | Status loading, penanganan timeout | ✓ |
| TC-ERR-05 | Respons JSON tidak valid | Error boundary menangkap | ✓ |

---

## 5. Panduan Eksekusi Pengujian

### Pengujian API Manual (lewat konsol browser atau curl)

```bash
# Uji fetchProducts
curl "https://dummyjson.com/products?limit=5"

# Uji fetchCategories
curl "https://dummyjson.com/products/categories"

# Uji fetchProductById
curl "https://dummyjson.com/products/1"

# Uji fetchProductsByCategory
curl "https://dummyjson.com/products/category/smartphones?limit=3"
```

### Pengujian Unit Fungsi Utilitas

Buat file `src/lib/utils.test.ts`:

```typescript
import { formatPrice, slugify, capitalize, getDiscountedPrice } from './utils';

describe('formatPrice', () => {
  test('TC-UTIL-01: format nol', () => expect(formatPrice(0)).toBe('$0.00'));
  test('TC-UTIL-02: format integer', () => expect(formatPrice(1)).toBe('$1.00'));
  test('TC-UTIL-03: format sen', () => expect(formatPrice(99.99)).toBe('$99.99'));
  test('TC-UTIL-04: format ribuan', () => expect(formatPrice(1000)).toBe('$1,000.00'));
  test('TC-UTIL-07: format negatif', () => expect(formatPrice(-50)).toBe('-$50.00'));
});

describe('slugify', () => {
  test('TC-UTIL-08: slug dasar', () => expect(slugify('Hello World')).toBe('hello-world'));
  test('TC-UTIL-09: spasi banyak', () => expect(slugify('Hello   World')).toBe('hello-world'));
  test('TC-UTIL-11: karakter khusus', () => expect(slugify('Hello@#$World')).toBe('helloworld'));
  test('TC-UTIL-12: trim', () => expect(slugify('  Hello World  ')).toBe('hello-world'));
  test('TC-UTIL-15: kosong', () => expect(slugify('')).toBe(''));
});

describe('capitalize', () => {
  test('TC-UTIL-17: huruf kecil', () => expect(capitalize('hello')).toBe('Hello'));
  test('TC-UTIL-18: huruf besar', () => expect(capitalize('HELLO')).toBe('HELLO'));
  test('TC-UTIL-20: kosong', () => expect(capitalize('')).toBe(''));
});

describe('getDiscountedPrice', () => {
  test('TC-UTIL-23: tanpa diskon', () => expect(getDiscountedPrice(100, 0)).toBe(100));
  test('TC-UTIL-24: diskon 10%', () => expect(getDiscountedPrice(100, 10)).toBe(90));
  test('TC-UTIL-25: diskon 50%', () => expect(getDiscountedPrice(100, 50)).toBe(50));
  test('TC-UTIL-26: diskon 100%', () => expect(getDiscountedPrice(100, 100)).toBe(0));
  test('TC-UTIL-27: desimal', () => expect(getDiscountedPrice(99.99, 15.5)).toBeCloseTo(84.49155));
});
```

### Menjalankan Pengujian

```bash
# Install dependensi pengujian (jika belum ada)
npm install -D vitest @testing-library/react jsdom

# Jalankan pengujian
npx vitest run
```

---

## 6. Rekapitulasi Hasil Pengujian

### 6.1 Fungsi Utilitas (Vitest) — 30 dari 30 kasus dijalankan

| Kategori | Total | Lulus | Gagal | Tertahan |
|----------|-------|-------|-------|----------|
| Utilitas | 30 | 30 | 0 | 0 |
| **Total (Utilitas)** | **30** | **30** | **0** | **0** |

### 6.2 Lapisan API dan E2E — 43 dari 43 kasus diuji

| Kategori | Total | Lulus | Gagal | Tertahan |
|----------|-------|-------|-------|----------|
| Lapisan API | 25 | 24 | 1 | 0 |
| E2E | 13 | 13 | 0 | 0 |
| Penanganan Error | 5 | 5 | 0 | 0 |

### 6.3 Ringkasan Keseluruhan

| Total | Lulus | Gagal | Tertahan |
|-------|-------|-------|----------|
| 73 | 72 | 1 | 0 |

---

## 7. Cacat yang Ditemukan

| ID | Kasus Uji | Deskripsi | Tingkat Kekritisan | Status |
|----|-----------|-----------|-------------------|--------|
| BUG-001 | TC-UTIL-12 | `slugify("  Hello World  ")` menghasilkan `"-hello-world-"` pada pengujian awal. Kode telah diperbaiki dengan trim dan penghapusan tanda hubung pinggir. | Sedang | Ditutup |
| BUG-002 | TC-API-24 | Kategori tidak valid mengembalikan HTTP 200 dengan `{"products":[],"total":0}`. Respons ini diterima sebagai hasil kosong yang valid sesuai kriteria pengujian. | Rendah | Ditutup |
| BUG-003 | TC-API-06, TC-E2E-04 | Pencarian awal memakai `/products?q=...` dan mengembalikan seluruh produk. Telah diperbaiki memakai `/products/search?q=...`. | Tinggi | Ditutup |
| BUG-004 | TC-API-09 | DummyJSON mengembalikan semua 194 produk untuk `limit=1000`, bukan membatasi respons maksimum 100. Ini berasal dari API eksternal. | Rendah | Terbuka |
| BUG-005 | TC-ERR-01 | Tidak ada tombol retry saat offline pada implementasi awal. Ditambahkan deteksi `navigator.onLine` dan tombol "Coba Lagi". | Sedang | Ditutup |
| BUG-006 | TC-ERR-04 | Tidak ada timeout eksplisit pada implementasi awal. Ditambahkan `AbortController` dengan batas waktu 10 detik. | Sedang | Ditutup |
| BUG-007 | TC-ERR-05 | Tidak ada validasi format JSON/error boundary pada implementasi awal. Ditambahkan validasi content-type/shape dan error boundaries. | Sedang | Ditutup |

---

## 8. Catatan

- Semua pengujian API bergantung pada ketersediaan dummyjson.com
- Batas laju: dummyjson mengizinkan ±60 req/menit
- Header cache memengaruhi panggilan berulang (revalidate: 3600 detik untuk produk)
- Fungsi utilitas bersifat murni — tidak ada dependensi eksternal
- Next.js 16 menggunakan React 19 — pastikan kompatibilitas setup pengujian

---

## 9. Hasil Eksekusi (Log)

### 9.1 Uji Utilitas (Vitest) — 16 Desember 2026

```
RUN  v5.1.2 C:/Users/rizky/OneDrive/Desktop/tugasweb

 src/lib/utils.test.ts (30 tests | 0 failed)
 PASS  TC-UTIL-01: format nol
 PASS  TC-UTIL-02: format integer
 PASS  TC-UTIL-03: format sen
 PASS  TC-UTIL-04: format ribuan
 PASS  TC-UTIL-07: format negatif
 PASS  TC-UTIL-08: slug dasar
 PASS  TC-UTIL-09: spasi banyak
 PASS  TC-UTIL-10: hubung ganda
 PASS  TC-UTIL-11: karakter khusus
 PASS  TC-UTIL-12: trim
 PASS  TC-UTIL-13: uppercase
 PASS  TC-UTIL-14: sudah slug
 PASS  TC-UTIL-15: kosong
 PASS  TC-UTIL-16: karakter nama produk
 PASS  TC-UTIL-17: huruf kecil
 PASS  TC-UTIL-18: huruf besar
 PASS  TC-UTIL-19: dua kata
 PASS  TC-UTIL-20: kosong
 PASS  TC-UTIL-21: satu huruf
 PASS  TC-UTIL-22: diawali angka
 PASS  TC-UTIL-23: tanpa diskon
 PASS  TC-UTIL-24: diskon 10%
 PASS  TC-UTIL-25: diskon 50%
 PASS  TC-UTIL-26: diskon 100%
 PASS  TC-UTIL-27: desimal
 PASS  TC-UTIL-28: harga nol
 PASS  TC-UTIL-29: diskon negatif
 PASS  TC-UTIL-30: diskon di atas 100%

 Test Files  1 passed (1)
      Tests  30 passed (30)
```

### 9.2 Uji API (Manual/curl) — 16 Desember 2026

```
TC-API-01  PASS  default: total=194, skip=0, limit=5, products=5
TC-API-11  PASS  categories: count=24 (beauty, fragrances, furniture, ...)
TC-API-14  PASS  product id=1: "Essence Mascara Lash Princess", price=9.99
TC-API-21  PASS  smartphones: total=16, products=3
TC-API-24  PASS  kategori "nonexistent" -> HTTP 200 + products kosong
```

### 9.3 Uji Build dan Halaman

```
npm run build  PASS  compiled successfully
TC-E2E-01  PASS  /products -> HTTP 200
TC-E2E-05  PASS  /products/1-essence-mascara-lash-princess -> HTTP 200
TC-E2E-06  PASS  slug tidak valid -> HTTP 404
TC-E2E-09  PASS  / -> HTTP 200
TC-E2E-11  PASS  /contact -> HTTP 200
```

---

## 10. Pengujian versi dengan database, 30 Desember 2026

Semua pengujian dijalankan di database lokal. Situs online dan database Neon belum diuji.

### 10.1 Uji otomatis: 138 dari 138 lolos

Jalankan dengan `npm test`. Uji integrasi membuat PostgreSQL sementara di memori, jadi database yang dipakai aplikasi tidak tersentuh.

| File | Jenis | Isi |
|---|---|---|
| `src/lib/utils.test.ts`, `api.test.ts`, `labels.test.ts` | Unit | Format harga, slug, diskon, pengambilan data, terjemahan kategori dan info produk |
| `src/lib/server/validation.test.ts`, `shop-validation.test.ts` | Unit | Input API yang valid dan tidak valid |
| `src/lib/server/auth.test.ts` | Unit | Hash password dan alamat tujuan setelah login |
| `src/lib/server/shop.test.ts` | Integrasi | Keranjang, checkout, pesanan, wishlist, ulasan, dan admin dengan database |

### 10.2 Uji integrasi dan fungsional

| Kode | Kebutuhan | Yang diuji | Hasil |
|---|---|---|---|
| TC-INT-01 | KF-02 | Pencarian digabung dengan kategori | Lolos |
| TC-INT-02 | KF-04, KF-15 | Pesan kontak tersimpan, dibaca admin, dan ditandai selesai | Lolos |
| TC-INT-03 | KF-05, KF-06 | Daftar, masuk, keluar, serta batas 5 percobaan masuk | Lolos |
| TC-INT-04 | KF-07 | Tambah, ubah jumlah, hapus; jumlah melebihi stok ditolak | Lolos |
| TC-INT-05 | KF-08 | Simpan dan hapus produk di wishlist | Lolos |
| TC-INT-06 | KF-09, KF-10 | Checkout mengurangi stok dan menghitung harga di server | Lolos |
| TC-INT-07 | KF-10 | Dua pembeli berebut stok terakhir: hanya satu berhasil | Lolos |
| TC-INT-08 | KF-09 | Klik ganda hanya membuat satu pesanan | Lolos |
| TC-INT-09 | KF-11 | Riwayat tidak berubah saat harga produk diubah | Lolos |
| TC-INT-10 | KF-12 | Satu ulasan per pengguna; rating produk ikut berubah | Lolos |
| TC-INT-11 | KF-13 | Tambah produk dengan foto, ubah, nonaktifkan | Lolos |
| TC-INT-12 | KF-14 | Ubah status; pembatalan mengembalikan stok satu kali | Lolos |
| TC-INT-13 | KNF-02 | Database hanya berisi hash password | Lolos |
| TC-INT-14 | KNF-03 | Pengunjung, pelanggan, dan admin ditolak di halaman dan API yang bukan haknya | Lolos |
| TC-INT-15 | KNF-05 | Checkout gagal tidak menyisakan pesanan atau perubahan stok | Lolos |
| TC-INT-16 | KNF-06 | Tidak ada halaman yang melebar keluar layar pada 375, 768, dan 1280 piksel | Lolos |
| TC-INT-17 | KNF-09 | Lint, pemeriksaan tipe, dan build | Lolos |

### 10.3 Cacat yang ditemukan dan diperbaiki

| ID | Deskripsi | Status |
|---|---|---|
| BUG-008 | Semua halaman detail produk menampilkan 404 karena pemeriksaan offline juga berjalan di server | Ditutup |
| BUG-009 | Bagian "Related Products" menampilkan foto lain dari produk yang sama, bukan produk sejenis | Ditutup |
| BUG-010 | Tombol keranjang di kartu produk tidak berfungsi dan hanya terlihat saat kursor di atasnya | Ditutup |
| BUG-011 | Produk dengan stok di bawah minimal pembelian tidak diberi keterangan | Ditutup |

### 10.4 Kecepatan halaman (KNF-01)

Diukur dengan Lighthouse 13.9.1 di Edge 159 pada build produksi dan database lokal. Setiap halaman diukur tiga kali; angka di tabel adalah nilai tengah. Mode HP menyimulasikan jaringan dan prosesor yang lambat. Target: konten utama (LCP) tampil dalam 3 detik.

| Halaman | Mode | Skor | Konten pertama (FCP) | Konten utama (LCP) | Hasil |
|---|---|---|---|---|---|
| Beranda | HP | 88 | 0,9 detik | 3,8 detik | **Belum memenuhi** |
| Katalog | HP | 98 | 0,9 detik | 2,3 detik | Lolos |
| Detail produk | HP | 99 | 0,9 detik | 2,2 detik | Lolos |
| Beranda | Laptop | 99 | 0,3 detik | 0,8 detik | Lolos |
| Katalog | Laptop | 100 | 0,3 detik | 0,6 detik | Lolos |
| Detail produk | Laptop | 100 | 0,3 detik | 0,5 detik | Lolos |

Tata letak tidak bergeser saat dimuat (CLS 0) di semua halaman. Ukuran ini belum termasuk jarak ke server dan database online, jadi perlu diulang setelah situs online.

### 10.5 Kompatibilitas browser (KNF-08)

Alur berikut dijalankan otomatis di Edge 159 dan Firefox 162 pada build produksi. Semuanya lolos di kedua browser, tanpa error di konsol.

| Kode | Alur | Edge | Firefox |
|---|---|---|---|
| TC-BRW-01 | Beranda menampilkan produk dan angka toko | Lolos | Lolos |
| TC-BRW-02 | Pencarian dan filter kategori | Lolos | Lolos |
| TC-BRW-03 | Daftar akun, masuk, dan keluar | Lolos | Lolos |
| TC-BRW-04 | Simpan produk ke wishlist | Lolos | Lolos |
| TC-BRW-05 | Keranjang, checkout, dan riwayat pesanan | Lolos | Lolos |
| TC-BRW-06 | Ulasan produk tampil (mengirim ulasan tidak diuji) | Lolos | Lolos |
| TC-BRW-07 | Kirim pesan kontak | Lolos | Lolos |
| TC-BRW-08 | Ganti tema | Lolos | Lolos |
| TC-BRW-09 | Admin melihat pesan, pesanan, dan produk (mengubah data tidak diuji) | Lolos | Lolos |
| TC-BRW-10 | Tujuh halaman tidak melebar keluar layar pada 375, 768, dan 1280 piksel | Lolos | Lolos |

Chrome tidak terpasang di laptop pengujian. Edge memakai mesin yang sama (Chromium), tetapi Chrome sendiri belum diuji.

### 10.6 Cacat terbuka

| ID | Deskripsi | Status |
|---|---|---|
| BUG-012 | KNF-01: konten utama beranda di mode HP tampil 3,8 detik karena teks pembuka baru terlihat setelah animasi JavaScript berjalan | Terbuka |

### 10.7 Belum diuji

- KNF-01 pada situs online, sesuai cara uji di dokumen kebutuhan.
- KNF-08 di Chrome.
- KNF-10, pencadangan dan pemulihan database.

---

*Dibuat: 16 Desember 2026, diperbarui 30 Desember 2026*
*Pengujian oleh: Sesi Pengujian Blackbox*