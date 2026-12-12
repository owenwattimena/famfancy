import { hashString, mulberry32, shuffle } from '../../core/random';
import type { Season } from '../../core/types';

/**
 * Kartu bingo dari seed (ARSITEKTUR §7.2). Kartu tidak disimpan: isinya dihitung ulang dari
 * kode cetak + nomor kartu + daftar kata versi saat dicetak. JANGAN ubah algoritma ini tanpa
 * menaikkan versi kode; tes "kartu emas" menjaga hasilnya tetap sama.
 */

export const SIZE = 5;
export const FREE = 12; // kotak tengah
export const CELLS = SIZE * SIZE;

const PREFIX: Record<Season, string> = { natal: 'NTL', paskah: 'PSK' };
/** Tanpa huruf/angka yang mirip (0/O, 1/I/L) supaya mudah diketik dari kertas. */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Kode cetak untuk satu daftar kata, mis. "NTL-3F9K". */
export function printCode(season: Season, words: readonly string[]): string {
  let h = hashString(words.join('|'));
  let tail = '';
  for (let i = 0; i < 4; i++) {
    tail += ALPHABET[h % ALPHABET.length];
    h = Math.floor(h / ALPHABET.length);
  }
  return `${PREFIX[season]}-${tail}`;
}

/** Rapikan ketikan host: huruf besar, tanpa spasi, tanda hubung disisipkan. */
export function normalizeCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw.length > 3 ? `${raw.slice(0, 3)}-${raw.slice(3)}` : raw;
}

/** 25 kata kartu (indeks 12 = kotak gratis ⭐, berisi null). */
export function makeCard(code: string, number: number, words: readonly string[]): (string | null)[] {
  const picked = shuffle(words, mulberry32(hashString(`${code}#${number}`))).slice(0, CELLS - 1);
  return [...picked.slice(0, FREE), null, ...picked.slice(FREE)];
}

export type Pattern = 'garis' | 'sudut' | 'penuh';

const LINES: number[][] = [
  ...Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => r * SIZE + c)),
  ...Array.from({ length: SIZE }, (_, c) => Array.from({ length: SIZE }, (_, r) => r * SIZE + c)),
  Array.from({ length: SIZE }, (_, i) => i * SIZE + i),
  Array.from({ length: SIZE }, (_, i) => i * SIZE + (SIZE - 1 - i)),
];
const CORNERS = [0, SIZE - 1, CELLS - SIZE, CELLS - 1];

/** Kotak yang tertandai karena katanya sudah keluar (kotak gratis selalu tertandai). */
export function marked(card: readonly (string | null)[], drawn: readonly string[]): boolean[] {
  const set = new Set(drawn);
  return card.map((w) => w === null || set.has(w));
}

/** Kotak yang membentuk pola menang, atau null kalau belum bingo. */
export function winningCells(card: readonly (string | null)[], drawn: readonly string[], pattern: Pattern): number[] | null {
  const m = marked(card, drawn);
  if (pattern === 'penuh') return m.every(Boolean) ? card.map((_, i) => i) : null;
  if (pattern === 'sudut') return CORNERS.every((i) => m[i]) ? CORNERS : null;
  const line = LINES.find((l) => l.every((i) => m[i]));
  return line ?? null;
}
