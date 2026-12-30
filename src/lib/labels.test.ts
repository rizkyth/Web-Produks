import { expect, test } from 'vitest';
import { categoryLabel, infoLabel } from './labels';

test.each([
  ['Ships in 3-5 business days', 'Dikirim dalam 3-5 hari kerja'],
  ['Ships in 1-2 business days', 'Dikirim dalam 1-2 hari kerja'],
  ['Ships in 2 weeks', 'Dikirim dalam 2 minggu'],
  ['Ships in 1 week', 'Dikirim dalam 1 minggu'],
  ['Ships in 1 month', 'Dikirim dalam 1 bulan'],
  ['Ships overnight', 'Tiba keesokan hari'],
  ['3 months warranty', 'Garansi 3 bulan'],
  ['5 year warranty', 'Garansi 5 tahun'],
  ['1 week warranty', 'Garansi 1 minggu'],
  ['Lifetime warranty', 'Garansi seumur hidup'],
  ['No warranty', 'Tanpa garansi'],
  ['30 days return policy', 'Dapat dikembalikan dalam 30 hari'],
  ['No return policy', 'Tidak dapat dikembalikan'],
  ['Dikirim hari ini', 'Dikirim hari ini'],
])('infoLabel: %s', (asal, hasil) => expect(infoLabel(asal)).toBe(hasil));

test('categoryLabel menerjemahkan yang dikenal dan merapikan yang lain', () => {
  expect(categoryLabel('mens-shoes')).toBe('Sepatu Pria');
  expect(categoryLabel('alat-tulis-kantor')).toBe('Alat tulis kantor');
});
