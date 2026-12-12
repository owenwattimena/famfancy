import { bingoListFor } from '../../content/load';
import { mulberry32, shuffle } from '../../core/random';
import type { InitContext, InitResult } from '../types';
import { makeCard, normalizeCode, winningCells, type Pattern } from './card';

/**
 * Logika Bingo Hari Raya, mode Satu HP dengan kartu cetak (PRD G5, USER-FLOW §5 G5). Murni: tanpa Svelte.
 *
 *   undi ──periksa(nomor)──▶ periksa: sah → pilih tim (+20) / belum → kembali undi
 *
 * Kartu tidak disimpan: isinya dihitung ulang dari kode cetak + nomor kartu (card.ts).
 */

export const POIN_BINGO = 20;
export const MAX_KARTU = 200;

export interface BingoSettings {
  pattern: Pattern;
  /** Kode cetak di kartu. Kosong = daftar kata saat ini. */
  code: string;
}

export const DEFAULT_SETTINGS: BingoSettings = { pattern: 'garis', code: '' };

export interface Check {
  number: number;
  /** Kotak pola menang, atau null kalau belum bingo. */
  win: number[] | null;
  /** Kartu ini sudah pernah dinyatakan menang. */
  already: boolean;
}

export interface BingoState {
  code: string;
  pattern: Pattern;
  /** Daftar kata versi kode cetak (disalin, supaya pemeriksaan tetap sama walau konten berubah). */
  words: string[];
  /** Urutan undian (diacak sekali di awal). */
  order: string[];
  drawn: number;
  check: Check | null;
  winners: { number: number; teamId: string | null }[];
  phase: 'undi' | 'selesai';
}

export type BingoAction =
  | { type: 'undi' }
  | { type: 'batalUndi' }
  | { type: 'periksa'; number: number }
  | { type: 'tutupPeriksa' }
  | { type: 'sah'; teamId: string | null }
  | { type: 'akhiri' };

export interface Outcome {
  state: BingoState;
  score?: { teamId: string; points: number; reason: string }[];
}

export function init(settings: BingoSettings, ctx: InitContext, currentCode: string): InitResult<BingoState> {
  const code = normalizeCode(settings.code || currentCode);
  const list = bingoListFor(code);
  if (!list || list.season !== ctx.season) {
    return { ok: false, error: `Kode cetak "${code}" tidak dikenal. Periksa kode di bawah kartu (mis. ${currentCode}).` };
  }
  const words = list.words.map((w) => w.kata);
  return {
    ok: true,
    state: { code, pattern: settings.pattern, words, order: shuffle(words, mulberry32(ctx.seed)), drawn: 0, check: null, winners: [], phase: 'undi' },
  };
}

export const drawnWords = (s: BingoState) => s.order.slice(0, s.drawn);
export const lastWord = (s: BingoState) => (s.drawn ? s.order[s.drawn - 1] : null);
export const cardOf = (s: BingoState, number: number) => makeCard(s.code, number, s.words);

export function reduce(s: BingoState, a: BingoAction): Outcome {
  switch (a.type) {
    case 'undi':
      return s.phase === 'undi' && !s.check && s.drawn < s.order.length ? { state: { ...s, drawn: s.drawn + 1 } } : { state: s };

    case 'batalUndi':
      return s.phase === 'undi' && !s.check && s.drawn > 0 ? { state: { ...s, drawn: s.drawn - 1 } } : { state: s };

    case 'periksa': {
      if (s.phase !== 'undi' || !Number.isInteger(a.number) || a.number < 1 || a.number > MAX_KARTU) return { state: s };
      const win = winningCells(cardOf(s, a.number), drawnWords(s), s.pattern);
      return { state: { ...s, check: { number: a.number, win, already: s.winners.some((w) => w.number === a.number) } } };
    }

    case 'tutupPeriksa':
      return { state: { ...s, check: null } };

    case 'sah': {
      if (!s.check?.win || s.check.already) return { state: s };
      const winners = [...s.winners, { number: s.check.number, teamId: a.teamId }];
      return {
        state: { ...s, winners, check: null },
        score: a.teamId ? [{ teamId: a.teamId, points: POIN_BINGO, reason: 'bingo.menang' }] : [],
      };
    }

    case 'akhiri':
      return { state: { ...s, phase: 'selesai', check: null } };
  }
}

/** Perkiraan untuk target mode Bersama: dua kali bingo dalam satu permainan. */
export const maxPoints = () => POIN_BINGO * 2;
