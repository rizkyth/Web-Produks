import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { createProduct, listMessages, setMessageDone, updateProduct } from './admin';
import { countCart, getCart, removeCartItem, setCartItem } from './cart';
import { createContactMessage } from './contact';
import { getDb } from './db';
import { createOrder, getOrder, listOrders, updateOrderStatus } from './orders';
import { createReview, getProduct, getStoreStats, listProducts } from './products';
import { addToWishlist, getWishlist, removeFromWishlist } from './wishlist';

// Uji integrasi: layanan server dijalankan pada PostgreSQL sementara di memori.
const PORT = 54399;
const DEWI = '00000000-0000-4000-8000-000000000001';
const BIMA = '00000000-0000-4000-8000-000000000002';
const penerima = { recipientName: 'Dewi', phone: '0800-0000-0000', address: 'Jl. Contoh 1' };
const status = (code: number) => expect.objectContaining({ status: code });
const stok = async (id: number) =>
  (await getDb().product.findUniqueOrThrow({ where: { id } })).stock;

let pg: PGlite;
let server: PGLiteSocketServer;

beforeAll(async () => {
  pg = await PGlite.create();
  await pg.exec(readFileSync('prisma/migrations/20261230000000_init/migration.sql', 'utf8'));
  server = new PGLiteSocketServer({ db: pg, host: '127.0.0.1', port: PORT, maxConnections: 50 });
  await server.start();
  process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable`;
}, 60_000);

afterAll(async () => {
  await getDb().$disconnect();
  await server.stop();
  await pg.close();
});

beforeEach(async () => {
  await pg.exec('TRUNCATE users, categories, contact_messages RESTART IDENTITY CASCADE');
  const db = getDb();
  await db.user.createMany({
    data: [
      { id: DEWI, name: 'Dewi', email: 'dewi@contoh.com', passwordHash: 'x' },
      { id: BIMA, name: 'Bima', email: 'bima@contoh.com', passwordHash: 'x' },
    ],
  });
  await db.category.create({ data: { id: 1, slug: 'uji', name: 'Uji' } });
  const produk = { categoryId: 1, description: 'Contoh', thumbnailUrl: 'x' };
  await db.product.createMany({
    data: [
      { ...produk, id: 1, sku: 'A', title: 'Apel', price: 9.99, discountPercentage: 10.48, stock: 5 },
      { ...produk, id: 2, sku: 'B', title: 'Buku', price: 20, stock: 1 },
      { ...produk, id: 3, sku: 'C', title: 'Ceri', price: 1, stock: 50, minimumOrderQuantity: 10 },
      { ...produk, id: 4, sku: 'D', title: 'Durian', price: 5, stock: 9, isActive: false },
    ],
  });
  await pg.exec("SELECT setval(pg_get_serial_sequence('products', 'id'), 4)");
});

describe('keranjang (KF-07)', () => {
  test('menambah, mengubah jumlah, menghitung total, dan menghapus', async () => {
    await setCartItem(DEWI, 1, 1);
    await setCartItem(DEWI, 1, 3);
    await setCartItem(DEWI, 2, 1);
    expect(await getCart(DEWI)).toMatchObject({ count: 4, total: 46.82 }); // 3 x 8.94 + 20
    await removeCartItem(DEWI, 1);
    expect(await countCart(DEWI)).toBe(1);
    expect(await countCart(BIMA)).toBe(0);
  });
  test.each([
    ['melebihi stok', 1, 6, 409],
    ['di bawah minimal pembelian', 3, 9, 409],
    ['produk nonaktif', 4, 1, 404],
    ['produk tidak ada', 99, 1, 404],
  ])('menolak %s', async (_label, id, jumlah, kode) => {
    await expect(setCartItem(DEWI, id, jumlah)).rejects.toEqual(status(kode));
  });
});

describe('checkout (KF-09, KF-10, KF-11)', () => {
  test('membuat pesanan, mengurangi stok, dan mengosongkan keranjang', async () => {
    await setCartItem(DEWI, 1, 2);
    const { id } = await createOrder(DEWI, penerima);
    expect(await getOrder(id, DEWI)).toMatchObject({ total: 17.88, status: 'pending', phone: penerima.phone });
    expect(await stok(1)).toBe(3);
    expect(await countCart(DEWI)).toBe(0);
  });
  test('menolak keranjang kosong', async () => {
    await expect(createOrder(DEWI, penerima)).rejects.toEqual(status(400));
  });
  test('checkout gagal tidak menyisakan pesanan atau perubahan stok (KNF-05)', async () => {
    await setCartItem(DEWI, 1, 2);
    await setCartItem(DEWI, 2, 1);
    await getDb().product.update({ where: { id: 2 }, data: { stock: 0 } });
    await expect(createOrder(DEWI, penerima)).rejects.toEqual(status(409));
    expect(await stok(1)).toBe(5);
    expect(await countCart(DEWI)).toBe(3);
    expect(await listOrders(DEWI)).toEqual([]);
  });
  test('dua pembeli berebut stok terakhir: hanya satu yang berhasil', async () => {
    await setCartItem(DEWI, 2, 1);
    await setCartItem(BIMA, 2, 1);
    const hasil = await Promise.allSettled([createOrder(DEWI, penerima), createOrder(BIMA, penerima)]);
    expect(hasil.map((h) => h.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await stok(2)).toBe(0);
  });
  test('klik ganda hanya membuat satu pesanan', async () => {
    await setCartItem(DEWI, 1, 1);
    await Promise.allSettled([createOrder(DEWI, penerima), createOrder(DEWI, penerima)]);
    expect(await listOrders(DEWI)).toHaveLength(1);
    expect(await stok(1)).toBe(4);
  });
  test('riwayat tidak berubah saat harga produk diubah', async () => {
    await setCartItem(DEWI, 2, 1);
    const { id } = await createOrder(DEWI, penerima);
    await updateProduct(2, { price: 99, title: 'Nama baru' });
    expect(await getOrder(id, DEWI)).toMatchObject({ total: 20, items: [{ title: 'Buku' }] });
  });
  test('pesanan orang lain tidak dapat dibuka (KNF-03)', async () => {
    await setCartItem(DEWI, 1, 1);
    const { id } = await createOrder(DEWI, penerima);
    await expect(getOrder(id, BIMA)).rejects.toEqual(status(404));
  });
});

describe('admin (KF-13, KF-14, KF-15)', () => {
  test('membatalkan pesanan mengembalikan stok satu kali saja', async () => {
    await setCartItem(DEWI, 1, 2);
    const { id } = await createOrder(DEWI, penerima);
    await updateOrderStatus(id, 'processing');
    const hasil = await Promise.allSettled([updateOrderStatus(id, 'cancelled'), updateOrderStatus(id, 'cancelled')]);
    expect(hasil.map((h) => h.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await stok(1)).toBe(5);
    await expect(updateOrderStatus(id, 'shipped')).rejects.toEqual(status(409));
  });
  test('menambah, mengubah, dan menonaktifkan produk', async () => {
    const { id } = await createProduct({
      title: 'Baru', category: 'uji', brand: null, description: 'Uji', price: 10, discountPercentage: 0,
      stock: 4, minimumOrderQuantity: 1, isActive: true, image: 'foto-1',
    });
    await updateProduct(id, { price: 12, image: 'foto-2' });
    expect(await getProduct(id)).toMatchObject({ price: 12, stock: 4, thumbnail: 'foto-2', images: ['foto-2', 'foto-1'] });
    await updateProduct(id, { isActive: false });
    await expect(getProduct(id)).rejects.toEqual(status(404));
    await expect(updateProduct(id, { category: 'tidak-ada' })).rejects.toEqual(status(400));
    await expect(updateProduct(999, { price: 1 })).rejects.toEqual(status(404));
  });
  test('menandai pesan kontak selesai', async () => {
    await createContactMessage({ name: 'Tari', email: 'tari@contoh.com', message: 'Halo' });
    await setMessageDone(1, true);
    expect(await listMessages()).toMatchObject([{ name: 'Tari', done: true }]);
    await expect(setMessageDone(99, true)).rejects.toEqual(status(404));
  });
});

test('wishlist (KF-08)', async () => {
  await addToWishlist(DEWI, 1);
  await addToWishlist(DEWI, 1);
  expect(await getWishlist(DEWI)).toMatchObject([{ id: 1, finalPrice: 8.94 }]);
  await removeFromWishlist(DEWI, 1);
  expect(await getWishlist(DEWI)).toEqual([]);
  await expect(addToWishlist(DEWI, 4)).rejects.toEqual(status(404));
});

test('ulasan (KF-12): satu per pengguna, dan rating produk ikut berubah', async () => {
  await createReview({ id: DEWI, name: 'Dewi' }, 1, { rating: 4, comment: 'Bagus' });
  await createReview({ id: BIMA, name: 'Bima' }, 1, { rating: 1, comment: 'Kurang' });
  await expect(createReview({ id: DEWI, name: 'Dewi' }, 1, { rating: 5, comment: 'Lagi' })).rejects.toEqual(status(409));
  expect(await getProduct(1)).toMatchObject({ rating: 2.5 });
});

test('angka toko di beranda berasal dari database, tanpa produk nonaktif', async () => {
  await createReview({ id: DEWI, name: 'Dewi' }, 1, { rating: 4, comment: 'Bagus' });
  await createReview({ id: DEWI, name: 'Dewi' }, 2, { rating: 1, comment: 'Kurang' });
  expect(await getStoreStats()).toEqual({ products: 3, categories: 1, reviews: 2, rating: 2.5 });
});

test('pencarian dan kategori dapat digabung (KF-02)', async () => {
  const cari = (q: string, category = '') => listProducts({ q, category, limit: 10, skip: 0 });
  expect((await cari('apel', 'uji')).total).toBe(1);
  expect((await cari('apel', 'lain')).total).toBe(0);
  expect((await cari('durian')).total).toBe(0);
});
