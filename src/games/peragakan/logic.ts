import { pickFresh } from '../../core/history';
import { mulberry32 } from '../../core/random';
import { createTimer, pauseTimer, startTimer, type Timer } from '../../core/timer';
import { cyclePlayer, nextPlayerId, turnOrder } from '../../core/turns';
import type { Player, Team } from '../../core/types';
import type { KataItem, KataLevel } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Peragakan, mode Satu HP (PRD G2, USER-FLOW §5 G2). Murni: tanpa Svelte, waktu dari aksi.
 *
 *   giliran ──mulai──▶ ronde ──benar / lewati──▶ (kata berikutnya)
 *                        └─waktuHabis / kata habis──▶ rekap ──koreksi──▶ rekap ──simpan──▶ giliran berikutnya … ──▶ selesai
 *
 * Kata yang dilewati kembali ke belakang tumpukan dan bisa muncul lagi di ronde tim lain.
 * Poin baru masuk saat rekap disimpan, jadi ketukan ✓ yang salah cukup dikoreksi di rekap.
 */

export const POIN_KATA = 10;

export interface PeragakanSettings {
  durationSec: 45 | 60 | 90;
  roundsPerTeam: number;
  /** Batas lewati per ronde. 99 = tanpa batas. */
  skipLimit: number;
  level: KataLevel | 'campur';
}

export const DEFAULT_SETTINGS: PeragakanSettings = { durationSec: 60, roundsPerTeam: 2, skipLimit: 3, level: 'campur' };

export type Phase = 'giliran' | 'ronde' | 'rekap' | 'selesai';

export interface Hasil {
  id: string;
  ok: boolean;
}

export interface PeragakanState {
  /** Tumpukan kata; kata yang sedang diperagakan = deck[0]. */
  deck: string[];
  order: string[];
  turn: number;
  /** Pemeraga ronde ini (null kalau tim hanya berisi anggota tanpa nama). */
  performerId: string | null;
  /** Berapa kali tiap pemain sudah maju, supaya semua kebagian. */
  counts: Record<string, number>;
  results: Hasil[];
  skipsLeft: number;
  phase: Phase;
  timer: Timer;
  durationSec: number;
  skipLimit: number;
}

export type PeragakanAction =
  | { type: 'gantiPemeraga' }
  | { type: 'mulai'; now: number }
  | { type: 'benar' }
  | { type: 'lewati' }
  | { type: 'waktuHabis'; now: number }
  | { type: 'koreksi'; index: number }
  | { type: 'simpan' }
  | { type: 'lewatiGiliran' }
  | { type: 'timerMulai'; now: number }
  | { type: 'timerJeda'; now: number }
  | { type: 'akhiri' };

export interface PeragakanContext {
  teams: Team[];
  players: Player[];
}

export interface Outcome {
  state: PeragakanState;
  score?: { teamId: string; points: number; reason: string }[];
  used?: string[];
}

export function filterItems(items: readonly KataItem[], s: PeragakanSettings): KataItem[] {
  return items.filter((i) => !i.noPlay && (s.level === 'campur' || i.level === s.level));
}

export function init(items: readonly KataItem[], settings: PeragakanSettings, ctx: InitContext): InitResult<PeragakanState> {
  if (ctx.teams.length === 0) return { ok: false, error: 'Belum ada tim.' };
  const pool = filterItems(items, settings);
  if (pool.length < 5) return { ok: false, error: 'Kata untuk pilihan ini belum cukup. Coba level lain.' };
  const deck = pickFresh(pool.map((i) => i.id), pool.length, ctx.seen, mulberry32(ctx.seed));
  const order = turnOrder(ctx.teams, settings.roundsPerTeam);
  return {
    ok: true,
    state: {
      deck,
      order,
      turn: 0,
      performerId: nextPlayerId(ctx.players, order[0], {}),
      counts: {},
      results: [],
      skipsLeft: settings.skipLimit,
      phase: 'giliran',
      timer: createTimer(settings.durationSec * 1000),
      durationSec: settings.durationSec,
      skipLimit: settings.skipLimit,
    },
  };
}

export const teamOfTurn = (s: PeragakanState) => s.order[s.turn];
export const currentWord = (s: PeragakanState) => (s.phase === 'ronde' ? s.deck[0] : undefined);
export const roundPoints = (s: PeragakanState) => s.results.filter((r) => r.ok).length * POIN_KATA;

function endRound(s: PeragakanState, now: number): PeragakanState {
  return { ...s, phase: 'rekap', timer: pauseTimer(s.timer, now) };
}

/** Pindah ke giliran berikutnya (atau selesai). */
function nextTurn(s: PeragakanState, ctx: PeragakanContext, counts: Record<string, number>, deck: string[]): PeragakanState {
  const turn = s.turn + 1;
  const base = { ...s, counts, deck, results: [], skipsLeft: s.skipLimit, timer: createTimer(s.durationSec * 1000) };
  if (turn >= s.order.length) return { ...base, phase: 'selesai' };
  return { ...base, turn, phase: 'giliran', performerId: nextPlayerId(ctx.players, s.order[turn], counts) };
}

export function reduce(s: PeragakanState, a: PeragakanAction, ctx: PeragakanContext): Outcome {
  switch (a.type) {
    case 'gantiPemeraga':
      if (s.phase !== 'giliran') return { state: s };
      return { state: { ...s, performerId: cyclePlayer(ctx.players, teamOfTurn(s), s.performerId) } };

    case 'mulai':
      if (s.phase !== 'giliran' || s.deck.length === 0) return { state: s };
      return { state: { ...s, phase: 'ronde', results: [], timer: startTimer(createTimer(s.durationSec * 1000), a.now) } };

    case 'benar': {
      if (s.phase !== 'ronde') return { state: s };
      const [id, ...rest] = s.deck;
      const next = { ...s, deck: rest, results: [...s.results, { id, ok: true }] };
      // Tumpukan habis: ronde selesai lebih cepat (timer dihentikan di rekap).
      return { state: rest.length ? next : { ...next, phase: 'rekap', timer: { ...s.timer, endsAt: null } } };
    }

    case 'lewati': {
      if (s.phase !== 'ronde' || s.skipsLeft <= 0 || s.deck.length < 2) return { state: s };
      const [id, ...rest] = s.deck;
      return { state: { ...s, deck: [...rest, id], results: [...s.results, { id, ok: false }], skipsLeft: s.skipsLeft - 1 } };
    }

    case 'waktuHabis':
      if (s.phase !== 'ronde') return { state: s };
      return { state: endRound(s, a.now) };

    case 'koreksi': {
      if (s.phase !== 'rekap' || !s.results[a.index]) return { state: s };
      const results = s.results.map((r, i) => (i === a.index ? { ...r, ok: !r.ok } : r));
      return { state: { ...s, results } };
    }

    case 'simpan': {
      if (s.phase !== 'rekap') return { state: s };
      const ok = s.results.filter((r) => r.ok).map((r) => r.id);
      // Kata benar keluar dari tumpukan; kata yang dikoreksi jadi ✗ kembali ke belakang tumpukan.
      const back = s.results.filter((r) => !r.ok).map((r) => r.id);
      const deck = [...s.deck.filter((id) => !ok.includes(id)), ...back.filter((id) => !s.deck.includes(id) && !ok.includes(id))];
      const counts = s.performerId ? { ...s.counts, [s.performerId]: (s.counts[s.performerId] ?? 0) + 1 } : s.counts;
      const points = ok.length * POIN_KATA;
      return {
        state: nextTurn(s, ctx, counts, deck),
        score: points ? [{ teamId: teamOfTurn(s), points, reason: 'peragakan.ronde' }] : [],
        used: ok,
      };
    }

    case 'lewatiGiliran': {
      if (s.phase === 'selesai') return { state: s };
      // Kata yang sempat dilewati sudah ada di tumpukan; kata yang sempat ✓ dikembalikan (tidak dinilai).
      const deck = [...s.deck, ...s.results.filter((r) => r.ok).map((r) => r.id)];
      return { state: nextTurn(s, ctx, s.counts, deck) };
    }

    case 'timerMulai':
      return s.phase === 'ronde' ? { state: { ...s, timer: startTimer(s.timer, a.now) } } : { state: s };
    case 'timerJeda':
      return { state: { ...s, timer: pauseTimer(s.timer, a.now) } };

    case 'akhiri':
      return { state: { ...s, phase: 'selesai' } };
  }
}

/** Perkiraan poin maksimal untuk target mode Bersama: sekitar 1 kata per 15 detik. */
export const maxPoints = (s: PeragakanSettings, teamCount: number) =>
  teamCount * s.roundsPerTeam * Math.round(s.durationSec / 15) * POIN_KATA;
