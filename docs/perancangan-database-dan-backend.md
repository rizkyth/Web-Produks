# Perancangan Database dan Backend ShopHub

| | |
|---|---|
| **Proyek** | ShopHub (Web-Produks) |
| **Tahap** | Tahap 2, Perancangan Sistem |
| **Tanggal** | 30 Desember 2026 |
| **Dokumen terkait** | [Dokumen kebutuhan sistem](dokumen-kebutuhan-sistem.md), [Panduan database](panduan-database.md) |
| **Status** | Database, seluruh API, dan halamannya sudah dibuat dan diuji di database lokal. Database Neon belum dibuat. |

## 1. Tujuan

Saat ini semua data produk diambil langsung dari API publik DummyJSON. Rancangan ini menggantinya dengan database dan backend sendiri, sehingga keranjang, wishlist, pesanan, ulasan, dan form kontak dapat benar-benar berfungsi.

DummyJSON hanya dipakai satu kali untuk mengisi data awal.

**Batasan:** tidak ada pembayaran sungguhan. Pesanan hanya dicatat dan berubah status.

## 2. ERD

```mermaid
erDiagram
  CATEGORIES ||--o{ PRODUCTS : memuat
  PRODUCTS ||--o{ PRODUCT_IMAGES : punya
  PRODUCTS ||--o{ REVIEWS : menerima
  PRODUCTS ||--o{ CART_ITEMS : masuk
  PRODUCTS ||--o{ WISHLIST_ITEMS : disukai
  PRODUCTS ||--o{ ORDER_ITEMS : dibeli
  USERS ||--o{ SESSIONS : memiliki
  USERS |o--o{ REVIEWS : menulis
  USERS ||--o{ CART_ITEMS : mengisi
  USERS ||--o{ WISHLIST_ITEMS : menyimpan
  USERS ||--o{ ORDERS : membuat
  ORDERS ||--|{ ORDER_ITEMS : berisi
  USERS |o--o{ CONTACT_MESSAGES : mengirim

  USERS {
    uuid id PK
    string name
    string email UK
    string password_hash
    string role
    int failed_logins
    timestamp login_window_ends_at "opsional"
    timestamp created_at
  }
  SESSIONS {
    string token_hash PK
    uuid user_id FK
    timestamp expires_at
    timestamp created_at
  }
  CATEGORIES {
    int id PK
    string slug UK
    string name
  }
  PRODUCTS {
    int id PK
    int category_id FK
    string sku UK
    string title
    text description
    string brand "opsional"
    decimal price
    decimal discount_percentage
    int stock
    int minimum_order_quantity
    string shipping_information "opsional"
    string warranty_information "opsional"
    string return_policy "opsional"
    text[] tags
    string thumbnail_url
    boolean is_active
  }
  PRODUCT_IMAGES {
    int id PK
    int product_id FK
    string url
    int sort_order
  }
  REVIEWS {
    int id PK
    int product_id FK
    uuid user_id FK "opsional"
    string reviewer_name
    int rating
    text comment
    timestamp created_at
  }
  CART_ITEMS {
    uuid user_id PK, FK
    int product_id PK, FK
    int quantity
  }
  WISHLIST_ITEMS {
    uuid user_id PK, FK
    int product_id PK, FK
    timestamp created_at
  }
  ORDERS {
    uuid id PK
    uuid user_id FK
    string status
    decimal total
    string recipient_name
    string phone
    text address
    timestamp created_at
  }
  ORDER_ITEMS {
    int id PK
    uuid order_id FK
    int product_id FK
    string product_title
    decimal unit_price
    int quantity
  }
  CONTACT_MESSAGES {
    int id PK
    uuid user_id FK "opsional"
    string name
    string email
    text message
    string status
    timestamp created_at
  }
```

Versi yang bisa diedit di draw.io: [erd-shophub.drawio](erd-shophub.drawio)

## 3. Kamus data

| Tabel | Isi | Aturan utama |
|---|---|---|
| `users` | Akun pengguna | `role`: `customer` atau `admin`. Hanya hash password yang disimpan. `failed_logins` dan `login_window_ends_at` membatasi percobaan masuk. |
| `sessions` | Sesi login | Berlaku 7 hari. Token asli hanya ada di cookie; database menyimpan hash-nya. |
| `categories` | Kategori produk | `slug` unik dan dipakai di URL. |
| `products` | Data produk | `price` dan `stock` tidak boleh negatif. `discount_percentage` 0 sampai 100. `minimum_order_quantity` minimal 1. |
| `product_images` | Galeri foto produk | Ditampilkan menurut `sort_order`. |
| `reviews` | Ulasan produk | `rating` 1 sampai 5. `user_id` kosong untuk ulasan bawaan DummyJSON. |
| `cart_items` | Isi keranjang | Satu produk hanya satu baris per pengguna. `quantity` minimal 1. |
| `wishlist_items` | Produk favorit | Satu produk hanya satu baris per pengguna. |
| `orders` | Pesanan dan data penerima | `status`: `pending`, `processing`, `shipped`, `completed`, atau `cancelled`. |
| `order_items` | Produk dalam pesanan | Menyimpan salinan nama dan harga saat dibeli. |
| `contact_messages` | Pesan dari form kontak | `status`: `new` atau `handled`. Pengunjung tanpa akun boleh mengirim. |

### Data yang dihitung, tidak disimpan

- **Harga setelah diskon:** dari `price` dan `discount_percentage`.
- **Status ketersediaan:** dari `stock`.
- **Rating produk:** rata-rata `rating` di `reviews`. Angkanya bisa berbeda dari rating bawaan DummyJSON.

## 4. Keputusan rancangan

1. **Harga dan nama produk disalin ke `order_items`.** Riwayat pesanan tidak berubah walau produk diubah. `unit_price` adalah harga setelah diskon saat checkout.
2. **`brand` boleh kosong.** 92 dari 194 produk DummyJSON tidak memiliki brand.
3. **Produk dinonaktifkan, bukan dihapus.** `is_active = false` menyembunyikan produk tanpa merusak pesanan lama.
4. **Keranjang disimpan per pengguna di database.** Pengunjung harus login sebelum mengisi keranjang.
5. **Uang memakai tipe `decimal`** untuk menghindari kesalahan pembulatan.
6. **`role` dan `status` memakai tipe enum PostgreSQL**, sehingga nilai di luar daftar ditolak database.
7. **Satu pengguna hanya dapat menulis satu ulasan untuk tiap produk**, dijaga oleh indeks unik.
8. **Foto produk dari admin dikecilkan di browser dan disimpan di database**, sehingga tidak perlu layanan penyimpanan file. Jika fotonya banyak, pindahkan ke penyimpanan file.
9. **Row Level Security aktif di semua tabel tanpa policy.** Peran database selain pemilik tabel tidak dapat membaca data.

## 5. Arsitektur backend

```mermaid
flowchart TD
  A[Browser] --> B[Halaman Next.js]
  A --> C[API: Route Handlers]
  B --> D[Modul layanan di server]
  C --> D
  D --> E[Prisma]
  E --> F[(PostgreSQL di Neon)]
  C -. memeriksa sesi login .-> G[Modul login]
  G --> E
```

| Lapisan | Teknologi | Tugas |
|---|---|---|
| Tampilan | Next.js App Router | Menampilkan halaman |
| API | Route Handlers | Validasi input, cek login dan peran |
| Logika | Modul layanan di server | Aturan stok, total harga, dan pesanan |
| Akses data | Prisma | Query dan migrasi |
| Database | PostgreSQL di Neon, dibuat lewat Vercel | Penyimpanan data |
| Login | Modul sendiri: hash scrypt dan cookie sesi | Pendaftaran, login, dan sesi |
| Hosting | Vercel | Menjalankan aplikasi |

Browser tidak mengakses tabel secara langsung. Semua akses data melewati server.

## 6. Rancangan API

| Metode | Endpoint | Fungsi | Akses |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Daftar, masuk, keluar | Semua |
| GET | `/api/auth/me` | Pengguna yang sedang masuk | Semua |
| GET | `/api/products` | Daftar produk, dengan `q`, `category`, `limit`, `skip` | Semua |
| GET | `/api/products/:id` | Detail produk | Semua |
| GET | `/api/categories` | Daftar kategori | Semua |
| GET | `/api/products/:id/reviews` | Baca ulasan | Semua |
| POST | `/api/products/:id/reviews` | Tulis ulasan | Login |
| GET | `/api/cart` | Lihat keranjang | Login |
| PUT, DELETE | `/api/cart/:productId` | Atur jumlah atau hapus produk | Login |
| GET | `/api/wishlist` | Lihat wishlist | Login |
| PUT, DELETE | `/api/wishlist/:productId` | Tambah atau hapus favorit | Login |
| GET, POST | `/api/orders` | Riwayat pesanan, checkout | Login |
| GET | `/api/orders/:id` | Detail pesanan | Pemilik pesanan |
| POST | `/api/contact` | Kirim pesan | Semua, jumlah kiriman dibatasi |
| GET, POST, PATCH | `/api/admin/products` dan `/api/admin/products/:id` | Lihat, tambah, ubah, nonaktifkan produk | Admin |
| GET, PATCH | `/api/admin/orders` dan `/api/admin/orders/:id` | Lihat pesanan, ubah status | Admin |
| GET, PATCH | `/api/admin/messages` dan `/api/admin/messages/:id` | Lihat dan tandai pesan | Admin |

Percobaan masuk dibatasi 5 kali salah per akun, lalu akun menunggu 5 menit. Pendaftaran dibatasi 50 akun secara keseluruhan dalam 10 menit.

Form kontak dibatasi 3 pesan per email dan 50 pesan secara keseluruhan dalam 10 menit.

Kode kesalahan: `400` input tidak valid, `401` belum login, `403` tidak berhak, `404` tidak ditemukan, `409` stok tidak cukup, `429` terlalu banyak permintaan.

## 7. Alur checkout

Semua langkah berjalan dalam satu transaksi database. Jika satu langkah gagal, semuanya dibatalkan.

1. Ambil isi keranjang pengguna. Tolak jika kosong.
2. Pastikan setiap produk masih aktif, stoknya cukup, dan jumlahnya memenuhi `minimum_order_quantity`.
3. Hitung ulang harga dan total di server. Harga dari browser tidak dipakai.
4. Buat `orders` dan `order_items`.
5. Kurangi stok, dengan syarat stok masih cukup saat baris diubah.
6. Kosongkan keranjang.

Jika pesanan dibatalkan, stok dikembalikan.

Use Case, Activity, dan Sequence Diagram: [uml-shophub.drawio](uml-shophub.drawio) (satu file, tiga halaman)

## 8. Keamanan

- Peran dan kepemilikan data diperiksa di server pada setiap permintaan.
- Semua input divalidasi di server.
- Kunci dan URL database disimpan di environment variable, tidak di repository.
- Password disimpan sebagai hash scrypt dengan salt acak.
- Cookie sesi memakai `HttpOnly`, `Secure`, dan `SameSite=Lax`.
- Peran `admin` tidak dapat dipilih sendiri saat mendaftar.

## 9. Halaman yang perlu ditambahkan

Login dan daftar, keranjang, wishlist, checkout, riwayat pesanan, dan admin sederhana.

Rancangan tampilannya: [wireframe-shophub.drawio](wireframe-shophub.drawio)

## 10. Yang perlu dipastikan sebelum implementasi

- Apakah dosen mewajibkan database tertentu, misalnya MySQL.
- Batas paket gratis Neon dan fasilitas backup-nya, karena backup termasuk ketentuan Tahap 4.
