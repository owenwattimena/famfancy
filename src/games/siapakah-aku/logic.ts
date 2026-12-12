import { pickFresh } from '../../core/history';
import { mulberry32 } from '../../core/random';
import { createTimer, pauseTimer, startTimer, type Timer } from '../../core/timer';
import { cyclePlayer, nextPlayerId, turnOrder } from '../../core/turns';
import type { Player, Team } from '../../core/types';
import type { TokohItem } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Siapakah Aku?, mode Satu HP (PRD G3, USER-FLOW §5 G3). Murni: tanpa Svelte, waktu dari aksi.
 *
 *   giliran ──tunjukkan──▶ identitas (5 dtk untuk semua kecuali penebak) ──tutup──▶ tanya
 *   tanya: +1 / −1 pertanyaan, petunjuk (−5) ──tertebak / menyerah──▶ dibuka ──lanjut──▶ giliran berikutnya … ──▶ selesai
 *
 * Skor: tertebak dalam ≤5 pertanyaan +20, ≤10 +15, ≤20 +10; setiap petunjuk −5; menyerah 0.
 */

export const POTONGAN_PETUNJUK = 5;

export interface SiapakahSettings {
  /** Batas pertanyaan. */
  limit: 10 | 20;
  roundsPerTeam: number;
  /** 0 = tanpa timer. */
  timerSec: number;
}

export const DEFAULT_SETTINGS: SiapakahSettings = { limit: 20, roundsPerTeam: 1, timerSec: 0 };

export type Phase = 'giliran' | 'identitas' | 'tanya' | 'dibuka' | 'selesai';

export interface Result {
  guessed: boolean;
  points: number;
}

interface Core {
  ids: string[];
  order: string[];
  turn: number;
  guesserId: string | null;
  counts: Record<string, number>;
  questions: number;
  hints: number;
  phase: Phase;
  result: Result | null;
  timer: Timer;
  limit: number;
  timerSec: number;
}

export interface SiapakahState extends Core {
  /** Keadaan sebelum Tertebak/Menyerah, untuk "Salah ketuk?". Hanya satu langkah. */
  prev: Core | null;
}

export type SiapakahAction =
  | { type: 'gantiPenebak' }
  | { type: 'tunjukkan' }
  | { type: 'tutup'; now: number }
  | { type: 'tanya' }
  | { type: 'kurangi' }
  | { type: 'petunjuk' }
  | { type: 'tertebak'; now: number }
  | { type: 'menyerah'; now: number }
  | { type: 'batal'; now: number }
  | { type: 'lanjut' }
  | { type: 'lewatiGiliran' }
  | { type: 'timerMulai'; now: number }
  | { type: 'timerJeda'; now: number }
  | { type: 'akhiri' };

export interface SiapakahContext {
  teams: Team[];
  players: Player[];
}

export interface Outcome {
  state: SiapakahState;
  score?: { teamId: string; points: number; reason: string }[];
  used?: string[];
}

/** Poin kalau tertebak sekarang. */
export function pointsFor(questions: number, hints: number): number {
  const base = questions <= 5 ? 20 : questions <= 10 ? 15 : 10;
  return Math.max(0, base - hints * POTONGAN_PETUNJUK);
}

export function init(items: readonly TokohItem[], settings: SiapakahSettings, ctx: InitContext): InitResult<SiapakahState> {
  if (ctx.teams.length === 0) return { ok: false, error: 'Belum ada tim.' };
  const pool = items.filter((i) => !i.noPlay);
  const order = turnOrder(ctx.teams, settings.roundsPerTeam);
  if (pool.length < order.length) return { ok: false, error: `Identitas belum cukup untuk ${order.length} giliran. Kurangi jumlah putaran.` };
  return {
    ok: true,
    state: {
      ids: pickFresh(pool.map((i) => i.id), order.length, ctx.seen, mulberry32(ctx.seed)),
      order,
      turn: 0,
      guesserId: nextPlayerId(ctx.players, order[0], {}),
      counts: {},
      questions: 0,
      hints: 0,
      phase: 'giliran',
      result: null,
      timer: createTimer(settings.timerSec * 1000),
      limit: settings.limit,
      timerSec: settings.timerSec,
      prev: null,
    },
  };
}

export const teamOfTurn = (s: SiapakahState) => s.order[s.turn];
export const currentId = (s: SiapakahState) => s.ids[s.turn];
const strip = ({ prev: _prev, ...core }: SiapakahState): Core => core;

function finish(s: SiapakahState, guessed: boolean, now: number): Outcome {
  const points = guessed ? pointsFor(s.questions, s.hints) : 0;
  return {
    state: { ...s, phase: 'dibuka', result: { guessed, points }, timer: pauseTimer(s.timer, now), prev: strip(s) },
    score: points ? [{ teamId: teamOfTurn(s), points, reason: 'siapakah.tertebak' }] : [],
    used: [currentId(s)],
  };
}

export function reduce(s: SiapakahState, a: SiapakahAction, ctx: SiapakahContext): Outcome {
  switch (a.type) {
    case 'gantiPenebak':
      if (s.phase !== 'giliran') return { state: s };
      return { state: { ...s, guesserId: cyclePlayer(ctx.players, teamOfTurn(s), s.guesserId) } };

    case 'tunjukkan':
      return s.phase === 'giliran' ? { state: { ...s, phase: 'identitas' } } : { state: s };

    case 'tutup': {
      if (s.phase !== 'identitas') return { state: s };
      const timer = s.timerSec ? startTimer(createTimer(s.timerSec * 1000), a.now) : s.timer;
      return { state: { ...s, phase: 'tanya', timer } };
    }

    case 'tanya':
      if (s.phase !== 'tanya' || s.questions >= s.limit) return { state: s };
      return { state: { ...s, questions: s.questions + 1 } };

    case 'kurangi':
      if (s.phase !== 'tanya' || s.questions === 0) return { state: s };
      return { state: { ...s, questions: s.questions - 1 } };

    case 'petunjuk':
      if (s.phase !== 'tanya' || s.hints >= 3) return { state: s };
      return { state: { ...s, hints: s.hints + 1 } };

    case 'tertebak':
      return s.phase === 'tanya' ? finish(s, true, a.now) : { state: s };
    case 'menyerah':
      return s.phase === 'tanya' ? finish(s, false, a.now) : { state: s };

    case 'batal': {
      if (!s.prev || s.phase !== 'dibuka') return { state: s };
      const back = { ...s.prev, prev: null };
      return { state: { ...back, timer: back.timerSec ? startTimer(back.timer, a.now) : back.timer } };
    }

    case 'lanjut':
    case 'lewatiGiliran': {
      if (a.type === 'lanjut' ? s.phase !== 'dibuka' : s.phase === 'selesai') return { state: s };
      const counts = a.type === 'lanjut' && s.guesserId ? { ...s.counts, [s.guesserId]: (s.counts[s.guesserId] ?? 0) + 1 } : s.counts;
      const turn = s.turn + 1;
      const base = { ...s, counts, questions: 0, hints: 0, result: null, prev: null, timer: createTimer(s.timerSec * 1000) };
      if (turn >= s.order.length) return { state: { ...base, phase: 'selesai' } };
      return { state: { ...base, turn, phase: 'giliran', guesserId: nextPlayerId(ctx.players, s.order[turn], counts) } };
    }

    case 'timerMulai':
      return s.timerSec && s.phase === 'tanya' ? { state: { ...s, timer: startTimer(s.timer, a.now) } } : { state: s };
    case 'timerJeda':
      return { state: { ...s, timer: pauseTimer(s.timer, a.now) } };

    case 'akhiri':
      return { state: { ...s, phase: 'selesai', prev: null } };
  }
}

export const maxPoints = (s: SiapakahSettings, teamCount: number) => teamCount * s.roundsPerTeam * 20;
