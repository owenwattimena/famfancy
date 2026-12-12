import { pickFresh } from '../../core/history';
import { mulberry32 } from '../../core/random';
import type { Team } from '../../core/types';
import type { EmojiItem, EmojiLevel } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Tebak Emoji, mode Satu HP (PRD G4, USER-FLOW §5 G4). Murni: tanpa Svelte.
 *
 *   soal: semua tim berebut. Host mengetuk tim yang menjawab → benar (dibuka, poin) / salah (tim itu keluar dari soal ini)
 *         petunjuk 1–3 boleh dibuka kapan saja, nilai turun: +10 → +7 → +4
 *   semua tim salah, atau host menekan "Tidak ada" → dibuka tanpa poin
 */

/** Nilai jawaban benar menurut jumlah petunjuk yang sudah dibuka (PRD G4). Petunjuk ke-3 tetap +4. */
export const NILAI = [10, 7, 4, 4] as const;
export const pointsFor = (hints: number) => NILAI[Math.min(hints, 3)];

export interface EmojiSettings {
  count: number;
  level: EmojiLevel | 'campur';
}

export const DEFAULT_SETTINGS: EmojiSettings = { count: 10, level: 'campur' };

export type Phase = 'soal' | 'dibuka' | 'selesai';

interface Core {
  ids: string[];
  index: number;
  hints: number;
  /** Tim yang sudah salah di soal ini. */
  tried: string[];
  phase: Phase;
  result: { teamId: string | null; points: number } | null;
}

export interface EmojiState extends Core {
  /** Keadaan sebelum Benar/Tidak ada, untuk "Salah ketuk?". Hanya satu langkah. */
  prev: Core | null;
}

export type EmojiAction =
  | { type: 'petunjuk' }
  | { type: 'benar'; teamId: string }
  | { type: 'salah'; teamId: string }
  | { type: 'tidakAda' }
  | { type: 'batal' }
  | { type: 'lanjut' }
  | { type: 'lewati' }
  | { type: 'akhiri' };

export interface Outcome {
  state: EmojiState;
  score?: { teamId: string; points: number; reason: string }[];
  used?: string[];
}

export function filterItems(items: readonly EmojiItem[], s: EmojiSettings): EmojiItem[] {
  return items.filter((i) => !i.noPlay && (s.level === 'campur' || i.level === s.level));
}

export function init(items: readonly EmojiItem[], settings: EmojiSettings, ctx: InitContext): InitResult<EmojiState> {
  if (ctx.teams.length === 0) return { ok: false, error: 'Belum ada tim.' };
  const pool = filterItems(items, settings);
  if (pool.length === 0) return { ok: false, error: 'Tidak ada soal untuk level ini. Coba level lain.' };
  const ids = pickFresh(pool.map((i) => i.id), settings.count, ctx.seen, mulberry32(ctx.seed));
  return { ok: true, state: { ids, index: 0, hints: 0, tried: [], phase: 'soal', result: null, prev: null } };
}

/** Petunjuk ke-n (1–3) untuk satu soal: kategori, huruf awal tiap kata, jumlah kata. */
export function hintText(item: EmojiItem, n: 1 | 2 | 3): string {
  const words = item.jawaban.split(/\s+/);
  if (n === 1) return item.kategori;
  if (n === 2) return words.map((w) => `${w[0].toUpperCase()}…`).join(' ');
  return `${words.length} kata`;
}

const strip = ({ prev: _prev, ...core }: EmojiState): Core => core;
export const currentId = (s: EmojiState) => s.ids[s.index];

function next(s: EmojiState): EmojiState {
  if (s.index + 1 >= s.ids.length) return { ...s, phase: 'selesai', prev: null };
  return { ...s, index: s.index + 1, hints: 0, tried: [], phase: 'soal', result: null, prev: null };
}

export function reduce(s: EmojiState, a: EmojiAction, teams: readonly Team[]): Outcome {
  switch (a.type) {
    case 'petunjuk':
      return s.phase === 'soal' && s.hints < 3 ? { state: { ...s, hints: s.hints + 1 } } : { state: s };

    case 'benar': {
      if (s.phase !== 'soal' || s.tried.includes(a.teamId)) return { state: s };
      const points = pointsFor(s.hints);
      return {
        state: { ...s, phase: 'dibuka', result: { teamId: a.teamId, points }, prev: strip(s) },
        score: [{ teamId: a.teamId, points, reason: 'emoji.benar' }],
        used: [currentId(s)],
      };
    }

    case 'salah': {
      if (s.phase !== 'soal' || s.tried.includes(a.teamId)) return { state: s };
      const tried = [...s.tried, a.teamId];
      if (teams.every((t) => tried.includes(t.id))) {
        return { state: { ...s, tried, phase: 'dibuka', result: { teamId: null, points: 0 }, prev: strip(s) }, used: [currentId(s)] };
      }
      return { state: { ...s, tried } };
    }

    case 'tidakAda':
      if (s.phase !== 'soal') return { state: s };
      return { state: { ...s, phase: 'dibuka', result: { teamId: null, points: 0 }, prev: strip(s) }, used: [currentId(s)] };

    case 'batal':
      return s.prev && s.phase === 'dibuka' ? { state: { ...s.prev, prev: null } } : { state: s };

    case 'lanjut':
      return s.phase === 'dibuka' ? { state: next(s) } : { state: s };

    case 'lewati':
      return s.phase === 'selesai' ? { state: s } : { state: next(s), used: [currentId(s)] };

    case 'akhiri':
      return { state: { ...s, phase: 'selesai', prev: null } };
  }
}

export const maxPoints = (s: EmojiSettings) => s.count * NILAI[0];
