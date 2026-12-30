import { describe, expect, test } from 'vitest';
import { safeNextPath } from '../utils';
import { hashPassword, verifyPassword } from './password';
import { parseLogin, parseRegister } from './validation';

const input = { name: 'Dewi', email: 'Dewi@Contoh.com', password: 'rahasia-uji' };

describe('password', () => {
  test('hash cocok hanya dengan password yang benar', async () => {
    const hash = await hashPassword(input.password);
    expect(hash).not.toContain(input.password);
    expect(await verifyPassword(input.password, hash)).toBe(true);
    expect(await verifyPassword('salah-sekali', hash)).toBe(false);
  });
  test('password yang sama menghasilkan hash berbeda', async () => {
    expect(await hashPassword('sama-sama')).not.toBe(await hashPassword('sama-sama'));
  });
  test('menolak hash yang rusak', async () => {
    expect(await verifyPassword('x', '')).toBe(false);
  });
});

describe('parseRegister', () => {
  test('merapikan email dan mengabaikan peran dari input', () => {
    expect(parseRegister({ ...input, role: 'admin' })).toEqual({ ...input, email: 'dewi@contoh.com' });
  });
  test.each([
    ['password pendek', { ...input, password: '1234567' }],
    ['password terlalu panjang', { ...input, password: 'a'.repeat(129) }],
    ['password bukan teks', { ...input, password: 12345678 }],
    ['tanpa nama', { ...input, name: '' }],
  ])('menolak %s', (_label, body) => {
    expect(() => parseRegister(body)).toThrow(expect.objectContaining({ status: 400 }));
  });
});

test('parseLogin menolak password kosong', () => {
  expect(() => parseLogin({ email: input.email, password: '' })).toThrow('Password harus diisi.');
});

describe('safeNextPath', () => {
  test.each(['/cart', '/products?q=phone'])('menerima %s', (path) => expect(safeNextPath(path)).toBe(path));
  test.each([null, '', 'https://jahat.com', '//jahat.com', '/\\jahat.com', '/\t/jahat.com', 'javascript:alert(1)'])(
    'menolak %s', (path) => expect(safeNextPath(path)).toBe('/'));
});
