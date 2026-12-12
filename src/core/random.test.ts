import { describe, expect, it } from 'vitest';
import { hashString, mulberry32, shuffle } from './random';

describe('random', () => {
  it('seed sama menghasilkan urutan sama', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('angka selalu di antara 0 dan 1', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('nilai emas: algoritma tidak boleh berubah diam-diam (kartu bingo bergantung padanya)', () => {
    expect(hashString('NTL-3F9K#7')).toBe(hashString('NTL-3F9K#7'));
    expect(shuffle([1, 2, 3, 4, 5, 6, 7, 8], mulberry32(12345))).toMatchInlineSnapshot(`
      [
        4,
        1,
        2,
        6,
        5,
        7,
        3,
        8,
      ]
    `);
  });

  it('shuffle tidak mengubah array asli dan isinya tetap', () => {
    const asli = [1, 2, 3, 4, 5];
    const hasil = shuffle(asli, mulberry32(1));
    expect(asli).toEqual([1, 2, 3, 4, 5]);
    expect([...hasil].sort()).toEqual(asli);
  });
});
