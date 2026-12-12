/// <reference types="node" />
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Season } from '../core/types';
import { printCode } from '../games/bingo/card';
import { BingoWord } from './schema';
import natalBingo from './natal/bingo.json';
import arsip from './bingo-arsip.json';

/**
 * Tes konten bingo (ARSITEKTUR §8.2) + penjaga arsip kode cetak.
 * Setelah mengubah bingo.json, jalankan `npm run bingo:arsip` supaya versi baru masuk arsip.
 */
const PACKS: Partial<Record<Season, unknown[]>> = { natal: natalBingo };
const ARSIP_PATH = new URL('./bingo-arsip.json', import.meta.url);

describe.each(Object.entries(PACKS))('bingo %s', (season, raw) => {
  const words = raw!.map((r) => BingoWord.parse(r));
  const kata = words.map((w) => w.kata);
  const code = printCode(season as Season, kata);

  it('minimal 24 kata unik, masing-masing ≤ 14 huruf', () => {
    expect(new Set(kata.map((k) => k.toLowerCase())).size).toBe(kata.length);
    expect(kata.length).toBeGreaterThanOrEqual(24);
  });

  it(`versi daftar saat ini (${code}) ada di arsip`, () => {
    const entry = { season, words: words.map((w) => ({ kata: w.kata, ...(w.emoji ? { emoji: w.emoji } : {}) })) };
    if (process.env.UPDATE_BINGO) {
      const all = JSON.parse(fs.readFileSync(ARSIP_PATH, 'utf8'));
      if (!all[code]) fs.writeFileSync(ARSIP_PATH, JSON.stringify({ ...all, [code]: entry }, null, 2) + '\n');
      return;
    }
    const found = (arsip as Record<string, { words: { kata: string }[] }>)[code];
    expect(found, `Daftar kata bingo berubah. Jalankan "npm run bingo:arsip".`).toBeDefined();
    expect(found.words.map((w) => w.kata)).toEqual(kata);
  });
});

describe('arsip bingo', () => {
  it('setiap entri arsip cocok dengan kodenya sendiri (arsip tidak boleh diedit tangan)', () => {
    for (const [code, e] of Object.entries(arsip as Record<string, { season: Season; words: { kata: string }[] }>)) {
      expect(printCode(e.season, e.words.map((w) => w.kata))).toBe(code);
    }
  });
});
