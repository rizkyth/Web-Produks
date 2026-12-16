import { describe, expect, test } from 'vitest';
import { formatPrice, slugify, capitalize, getDiscountedPrice } from './utils';

describe('formatPrice', () => {
  test('TC-UTIL-01: format nol', () => expect(formatPrice(0)).toBe('$0.00'));
  test('TC-UTIL-02: format integer', () => expect(formatPrice(1)).toBe('$1.00'));
  test('TC-UTIL-03: format sen', () => expect(formatPrice(99.99)).toBe('$99.99'));
  test('TC-UTIL-04: format ribuan', () => expect(formatPrice(1000)).toBe('$1,000.00'));
  test('TC-UTIL-05: format jutaan', () => expect(formatPrice(1234567.89)).toBe('$1,234,567.89'));
  test('TC-UTIL-06: format satu sen', () => expect(formatPrice(0.01)).toBe('$0.01'));
  test('TC-UTIL-07: format negatif', () => expect(formatPrice(-50)).toBe('-$50.00'));
});

describe('slugify', () => {
  test('TC-UTIL-08: slug dasar', () => expect(slugify('Hello World')).toBe('hello-world'));
  test('TC-UTIL-09: spasi banyak', () => expect(slugify('Hello   World')).toBe('hello-world'));
  test('TC-UTIL-10: hubung ganda', () => expect(slugify('Hello-World')).toBe('hello-world'));
  test('TC-UTIL-11: karakter khusus', () => expect(slugify('Hello@#$World')).toBe('helloworld'));
  test('TC-UTIL-12: trim (BUG: menghasilkan -hello-world- bukan hello-world)', () => expect(slugify('  Hello World  ')).toBe('hello-world'));
  test('TC-UTIL-13: uppercase', () => expect(slugify('UPPERCASE')).toBe('uppercase'));
  test('TC-UTIL-14: sudah slug', () => expect(slugify('already-slug')).toBe('already-slug'));
  test('TC-UTIL-15: kosong', () => expect(slugify('')).toBe(''));
  test('TC-UTIL-16: karakter nama produk', () => expect(slugify('Product/Name\\With:Chars')).toBe('productnamewithchars'));
});

describe('capitalize', () => {
  test('TC-UTIL-17: huruf kecil', () => expect(capitalize('hello')).toBe('Hello'));
  test('TC-UTIL-18: huruf besar', () => expect(capitalize('HELLO')).toBe('HELLO'));
  test('TC-UTIL-19: dua kata', () => expect(capitalize('hello world')).toBe('Hello world'));
  test('TC-UTIL-20: kosong', () => expect(capitalize('')).toBe(''));
  test('TC-UTIL-21: satu huruf', () => expect(capitalize('a')).toBe('A'));
  test('TC-UTIL-22: diawali angka', () => expect(capitalize('123abc')).toBe('123abc'));
});

describe('getDiscountedPrice', () => {
  test('TC-UTIL-23: tanpa diskon', () => expect(getDiscountedPrice(100, 0)).toBe(100));
  test('TC-UTIL-24: diskon 10%', () => expect(getDiscountedPrice(100, 10)).toBe(90));
  test('TC-UTIL-25: diskon 50%', () => expect(getDiscountedPrice(100, 50)).toBe(50));
  test('TC-UTIL-26: diskon 100%', () => expect(getDiscountedPrice(100, 100)).toBe(0));
  test('TC-UTIL-27: desimal', () => expect(getDiscountedPrice(99.99, 15.5)).toBeCloseTo(84.49155));
  test('TC-UTIL-28: harga nol', () => expect(getDiscountedPrice(0, 50)).toBe(0));
  test('TC-UTIL-29: diskon negatif', () => expect(getDiscountedPrice(100, -10)).toBeCloseTo(110));
  test('TC-UTIL-30: diskon di atas 100%', () => expect(getDiscountedPrice(100, 150)).toBe(-50));
});
