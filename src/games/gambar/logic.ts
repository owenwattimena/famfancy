import { pickFresh } from '../../core/history';
import { mulberry32 } from '../../core/random';
import { createTimer, pauseTimer, startTimer, type Timer } from '../../core/timer';
import { cyclePlayer, nextPlayerId, turnOrder } from '../../core/turns';
import type { Player, Team } from '../../core/types';
import type { KataItem, KataLevel } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Gambar & Tebak, mode kertas (PRD G6, USER-FLOW §5 G6). Murni: tanpa Svelte, waktu dari aksi.
 *
 *   siapkan ──▶ giliran ──buka──▶ lihat (kata rahasia untuk penggambar) ──mulai──▶ gambar (timer)
 *   gambar ──tertebak──▶ dibuka (+10)
 *          └─waktuHabis──▶ curi (10 dtk, tim lain) ──curi(tim)──▶ dibuka (+5) / tidakAda ──▶ dibuka (0)
 *   dibuka ──lanjut──▶ giliran berikutnya … ──▶ selesai
 */

export const POIN_TEBAK = 10;
export const POIN_CURI = 5;
export const CURI_SEC = 10;

export interface GambarSettings {
  durationSec: 60 | 90;
  roundsPerTeam: number;
  level: KataLevel | 'campur';
}

export const DEFAULT_SETTINGS: GambarSettings = { durationSec: 60, roundsPerTeam: 1, level: 'campur' };

export type Phase = 'siapkan' | 'giliran' | 'lihat' | 'gambar' | 'curi' | 'dibuka' | 'selesai';

interface Core {
  ids: string[];
  order: string[];
  turn: number;
  drawerId: string | null;
  counts: Record<string, number>;
  phase: Phase;
  timer: Timer;
  durationSec: number;
  result: { teamId: string | null; points: number; stolen: boolean } | null;
}

export interface GambarState extends Core {
  /** Keadaan sebelum Tertebak/Curi, untuk "Salah ketuk?". */
  prev: Core | null;
}

export type GambarAction =
  | { type: 'siap' }
  | { type: 'gantiPenggambar' }
  | { type: 'buka' }
  | { type: 'mulai'; now: number }
  | { type: 'tertebak'; now: number }
  | { type: 'waktuHabis'; now: number }
  | { type: 'curi'; teamId: string; now: number }
  | { type: 'tidakAda'; now: number }
  | { type: 'batal'; now: number }
  | { type: 'lanjut' }
  | { type: 'lewatiGiliran' }
  | { type: 'timerMulai'; now: number }
  | { type: 'timerJeda'; now: number }
  | { type: 'akhiri' };

export interface Outcome {
  state: GambarState;
  score?: { teamId: string; points: number; reason: string }[];
  used?: string[];
}

export function filterItems(items: readonly KataItem[], s: GambarSettings): KataItem[] {
  return items.filter((i) => !i.noPlay && (s.level === 'campur' || i.level === s.level));
}

export function init(items: readonly KataItem[], settings: GambarSettings, ctx: InitContext): InitResult<GambarState> {
  if (ctx.teams.length === 0) return { ok: false, error: 'Belum ada tim.' };
  const order = turnOrder(ctx.teams, settings.roundsPerTeam);
  const pool = filterItems(items, settings);
  if (pool.length < order.length) return { ok: false, error: `Kata belum cukup untuk ${order.length} giliran. Kurangi ronde atau pilih level lain.` };
  return {
    ok: true,
    state: {
      ids: pickFresh(pool.map((i) => i.id), order.length, ctx.seen, mulberry32(ctx.seed)),
      order,
      turn: 0,
      drawerId: nextPlayerId(ctx.players, order[0], {}),
      counts: {},
      phase: 'siapkan',
      timer: createTimer(settings.durationSec * 1000),
      durationSec: settings.durationSec,
      result: null,
      prev: null,
    },
  };
}

export const teamOfTurn = (s: GambarState) => s.order[s.turn];
export const currentId = (s: GambarState) => s.ids[s.turn];
const strip = ({ prev: _prev, ...core }: GambarState): Core => core;

function reveal(s: GambarState, teamId: string | null, stolen: boolean, now: number): Outcome {
  const points = teamId ? (stolen ? POIN_CURI : POIN_TEBAK) : 0;
  return {
    state: { ...s, phase: 'dibuka', timer: pauseTimer(s.timer, now), result: { teamId, points, stolen }, prev: strip(s) },
    score: teamId ? [{ teamId, points, reason: stolen ? 'gambar.curi' : 'gambar.tebak' }] : [],
    used: [currentId(s)],
  };
}

export function reduce(s: GambarState, a: GambarAction, ctx: { teams: Team[]; players: Player[] }): Outcome {
  switch (a.type) {
    case 'siap':
      return s.phase === 'siapkan' ? { state: { ...s, phase: 'giliran' } } : { state: s };

    case 'gantiPenggambar':
      return s.phase === 'giliran' ? { state: { ...s, drawerId: cyclePlayer(ctx.players, teamOfTurn(s), s.drawerId) } } : { state: s };

    case 'buka':
      return s.phase === 'giliran' ? { state: { ...s, phase: 'lihat' } } : { state: s };

    case 'mulai':
      if (s.phase !== 'lihat') return { state: s };
      return { state: { ...s, phase: 'gambar', timer: startTimer(createTimer(s.durationSec * 1000), a.now) } };

    case 'tertebak':
      return s.phase === 'gambar' ? reveal(s, teamOfTurn(s), false, a.now) : { state: s };

    case 'waktuHabis': {
      if (s.phase !== 'gambar') return { state: s };
      // Tidak ada tim lain yang bisa mencuri → langsung dibuka.
      if (ctx.teams.length < 2) return reveal(s, null, false, a.now);
      return { state: { ...s, phase: 'curi', timer: startTimer(createTimer(CURI_SEC * 1000), a.now) } };
    }

    case 'curi':
      if (s.phase !== 'curi' || a.teamId === teamOfTurn(s) || !ctx.teams.some((t) => t.id === a.teamId)) return { state: s };
      return reveal(s, a.teamId, true, a.now);

    case 'tidakAda':
      return s.phase === 'curi' ? reveal(s, null, false, a.now) : { state: s };

    case 'batal': {
      if (!s.prev || s.phase !== 'dibuka') return { state: s };
      const back = { ...s.prev, prev: null };
      return { state: { ...back, timer: startTimer(back.timer, a.now) } };
    }

    case 'lanjut':
    case 'lewatiGiliran': {
      if (a.type === 'lanjut' ? s.phase !== 'dibuka' : s.phase === 'selesai' || s.phase === 'siapkan') return { state: s };
      const counts = a.type === 'lanjut' && s.drawerId ? { ...s.counts, [s.drawerId]: (s.counts[s.drawerId] ?? 0) + 1 } : s.counts;
      const turn = s.turn + 1;
      const base = { ...s, counts, result: null, prev: null, timer: createTimer(s.durationSec * 1000) };
      if (turn >= s.order.length) return { state: { ...base, phase: 'selesai' } };
      return { state: { ...base, turn, phase: 'giliran', drawerId: nextPlayerId(ctx.players, s.order[turn], counts) } };
    }

    case 'timerMulai':
      return s.phase === 'gambar' || s.phase === 'curi' ? { state: { ...s, timer: startTimer(s.timer, a.now) } } : { state: s };
    case 'timerJeda':
      return { state: { ...s, timer: pauseTimer(s.timer, a.now) } };

    case 'akhiri':
      return { state: { ...s, phase: 'selesai', prev: null } };
  }
}

export const maxPoints = (s: GambarSettings, teamCount: number) => teamCount * s.roundsPerTeam * POIN_TEBAK;
