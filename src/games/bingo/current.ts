import { bingoWords } from '../../content/load';
import type { Season } from '../../core/types';
import { printCode } from './card';

/** Kode cetak daftar kata saat ini (yang dipakai kalau mencetak sekarang). */
export const currentCode = (season: Season) => {
  const words = bingoWords(season);
  return words.length ? printCode(season, words.map((w) => w.kata)) : '';
};
