import { describe, expect, test } from 'vitest';
import { parseContact, parseId, parseProductQuery } from './validation';

const query = (text: string) => parseProductQuery(new URLSearchParams(text));
const contact = { name: 'Dewi', email: 'dewi@contoh.com', message: 'Halo' };

describe('parseProductQuery', () => {
  test('memakai nilai bawaan', () => {
    expect(query('')).toEqual({ q: '', category: '', limit: 12, skip: 0 });
  });
  test('membaca semua parameter', () => {
    expect(query('q=%20phone%20&category=smartphones&limit=100&skip=24')).toEqual({
      q: 'phone', category: 'smartphones', limit: 100, skip: 24,
    });
  });
  test.each(['limit=0', 'limit=101', 'limit=abc', 'limit=', 'limit=1.5', 'skip=-1', `q=${'a'.repeat(101)}`, 'q=a%00b'])(
    'menolak %s', (text) => {
      expect(() => query(text)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

describe('parseId', () => {
  test('menerima angka positif', () => expect(parseId('12')).toBe(12));
  test.each(['0', '-1', 'abc', '1.5', '2147483648', ''])('menolak "%s"', (id) => {
    expect(() => parseId(id)).toThrow(expect.objectContaining({ status: 404 }));
  });
});

describe('parseContact', () => {
  test('merapikan input', () => {
    expect(parseContact({ ...contact, name: ' Dewi ', email: 'Dewi@Contoh.com ' })).toEqual(contact);
  });
  test('mengabaikan kolom lain', () => {
    expect(parseContact({ ...contact, status: 'handled', userId: 'x' })).toEqual(contact);
  });
  test.each([
    ['bukan objek', null],
    ['nama kosong', { ...contact, name: '  ' }],
    ['nama bukan teks', { ...contact, name: 5 }],
    ['email salah', { ...contact, email: 'dewi@contoh' }],
    ['pesan terlalu panjang', { ...contact, message: 'a'.repeat(2001) }],
  ])('menolak %s', (_label, body) => {
    expect(() => parseContact(body)).toThrow(expect.objectContaining({ status: 400 }));
  });
});
