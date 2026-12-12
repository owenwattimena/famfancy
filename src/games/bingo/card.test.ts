import { describe, expect, it } from 'vitest';
import { FREE, makeCard, normalizeCode, printCode, winningCells } from './card';

const WORDS = Array.from({ length: 30 }, (_, i) => `kata${i + 1}`);

describe('kartu bingo', () => {
  it('kode cetak tetap untuk daftar yang sama, berubah kalau daftar berubah', () => {
    expect(printCode('natal', WORDS)).toBe(printCode('natal', [...WORDS]));
    expect(printCode('natal', WORDS)).toMatch(/^NTL-[2-9A-HJ-NP-Z]{4}$/);
    expect(printCode('natal', WORDS.slice(1))).not.toBe(printCode('natal', WORDS));
    expect(printCode('paskah', WORDS).startsWith('PSK-')).toBe(true);
  });

  it('ketikan kode dirapikan', () => {
    expect(normalizeCode(' ntl 3f9k ')).toBe('NTL-3F9K');
    expect(normalizeCode('ntl-3f9k')).toBe('NTL-3F9K');
  });

  it('kartu: 24 kata berbeda + kotak tengah gratis; nomor beda → kartu beda', () => {
    const a = makeCard('NTL-AAAA', 1, WORDS);
    expect(a).toHaveLength(25);
    expect(a[FREE]).toBeNull();
    expect(new Set(a.filter(Boolean)).size).toBe(24);
    expect(makeCard('NTL-AAAA', 2, WORDS)).not.toEqual(a);
    expect(makeCard('NTL-AAAA', 1, WORDS)).toEqual(a);
  });

  // Kartu emas: kalau tes ini gagal, algoritma kartu berubah dan kartu yang sudah dicetak tidak bisa diperiksa lagi.
  it('kartu emas', () => {
    expect(makeCard('NTL-3F9K', 7, WORDS).slice(0, 5)).toMatchInlineSnapshot(`
      [
        "kata22",
        "kata13",
        "kata29",
        "kata20",
        "kata12",
      ]
    `);
  });

  it('pola: garis (baris/kolom/diagonal), empat sudut, kartu penuh', () => {
    const card = makeCard('NTL-AAAA', 1, WORDS);
    const w = (idx: number[]) => idx.map((i) => card[i]!).filter(Boolean);
    expect(winningCells(card, [], 'garis')).toBeNull();
    expect(winningCells(card, w([0, 1, 2, 3, 4]), 'garis')).toEqual([0, 1, 2, 3, 4]);
    expect(winningCells(card, w([2, 7, 17, 22]), 'garis')).toEqual([2, 7, 12, 17, 22]); // kolom tengah lewat kotak gratis
    expect(winningCells(card, w([4, 8, 16, 20]), 'garis')).toEqual([4, 8, 12, 16, 20]);
    expect(winningCells(card, w([0, 4, 20]), 'sudut')).toBeNull();
    expect(winningCells(card, w([0, 4, 20, 24]), 'sudut')).toEqual([0, 4, 20, 24]);
    expect(winningCells(card, w([0, 4, 20, 24]), 'penuh')).toBeNull();
    expect(winningCells(card, card.filter(Boolean) as string[], 'penuh')).toHaveLength(25);
  });
});
