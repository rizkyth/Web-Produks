import { describe, expect, test } from 'vitest';
import { productPath } from '../utils';
import {
  parseCheckout, parseNewProduct, parseOrderStatus, parseProductChanges, parseQuantity, parseReview, parseUuid,
} from './validation';

const tolak = (run: () => unknown, status = 400) =>
  expect(run).toThrow(expect.objectContaining({ status }));
const penerima = { recipientName: 'Dewi', phone: '+62 800-0000-0000', address: 'Jl. Contoh 1' };
const produk = {
  title: 'Uji', category: 'beauty', brand: '', description: 'Contoh', price: 9.999, discountPercentage: 0,
  stock: 0, minimumOrderQuantity: 1, isActive: true, image: 'data:image/jpeg;base64,AAAA',
};

test.each([0, -1, 1.5, '2', null, NaN])('jumlah %s ditolak', (quantity) => tolak(() => parseQuantity({ quantity })));
test.each([0, 6, 4.5, '5'])('rating %s ditolak', (rating) => tolak(() => parseReview({ rating, comment: 'x' })));
test('status dan nomor pesanan tidak dikenal ditolak', () => {
  tolak(() => parseOrderStatus({ status: 'gratis' }));
  tolak(() => parseUuid('1 OR 1=1'), 404);
});

describe('parseCheckout', () => {
  test('menerima data lengkap dan membuang total dari browser', () => {
    expect(parseCheckout({ ...penerima, total: 0 })).toEqual(penerima);
  });
  test.each([{ phone: 'abc' }, { phone: '123' }, { address: ' ' }, { recipientName: '' }])('menolak %o', (ubah) =>
    tolak(() => parseCheckout({ ...penerima, ...ubah })));
});

describe('produk admin', () => {
  test('harga dibulatkan ke sen dan brand kosong menjadi null', () => {
    expect(parseNewProduct(produk)).toMatchObject({ price: 10, brand: null });
  });
  test.each([
    { price: 0 }, { discountPercentage: 101 }, { stock: -1 }, { stock: 1.5 }, { minimumOrderQuantity: 0 },
    { title: '' }, { isActive: 'ya' }, { image: undefined }, { image: 'https://contoh.com/a.jpg' },
    { image: 'data:image/svg+xml;base64,AAAA' }, { image: `data:image/png;base64,${'A'.repeat(400_000)}` },
  ])('menolak %o', (ubah) => tolak(() => parseNewProduct({ ...produk, ...ubah })));
  test('perubahan hanya berisi kolom yang dikirim', () => {
    expect(parseProductChanges({ price: 5, id: 9, sku: 'X' })).toEqual({ price: 5 });
    tolak(() => parseProductChanges({}));
  });
});

test('alamat produk aman untuk judul dengan karakter khusus', () => {
  expect(productPath({ id: 7, title: 'Kopi 50% / Susu?' })).toBe('/products/7-kopi-50-susu');
});
