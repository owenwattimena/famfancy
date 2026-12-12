import { pickFresh } from '../../core/history';
import { mulberry32 } from '../../core/random';
import { createTimer, pauseTimer, startTimer, type Timer } from '../../core/timer';
import { nextTeam } from '../../core/turns';
import type { Team } from '../../core/types';
import type { KuisItem, Label, Level } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Kuis Hari Raya, mode Satu HP (PRD G1, USER-FLOW §5 G1). Murni: tanpa Svelte, waktu dari aksi.
 *
 * Alur satu soal:
 *   soal ──pilih/kunci──▶ benar ─────────────────────────▶ dibuka (+10)
 *                       └▶ salah ─▶ lempar ─lemparKe─▶ soal (tim pencuri) ─kunci─▶ dibuka (+5 / 0)
 *                                        └ tidakAda ──▶ dibuka (0)
 *   dibuka ──lanjut──▶ soal berikutnya (giliran pindah) … ──▶ selesai
 */

export const POIN_BENAR = 10;
export const POIN_LEMPAR = 5;

export interface KuisSettings {
  count: number;
  level: Level | 'campur';
  labels: Label[];
  /** 0 = tanpa timer. */
  timerSec: number;
}

export const DEFAULT_SETTINGS: KuisSettings = { count: 10, level: 'campur', labels: ['alkitab', 'tradisi', 'umum'], timerSec: 30 };

export type Phase = 'soal' | 'lempar' | 'dibuka' | 'selesai';

export interface Result {
  /** Tim yang mendapat poin, null kalau tidak ada yang benar. */
  teamId: string | null;
  points: number;
}

interface Core {
  questionIds: string[];
  index: number;
  /** Tim yang mendapat giliran soal ini (berputar per soal). */
  turnTeamId: string;
  /** Tim yang sedang menjawab: tim giliran, atau tim yang menerima lemparan. */
  answeringTeamId: string;
  stealing: boolean;
  /** Tim yang sudah salah menjawab soal ini. */
  tried: string[];
  chosen: number | null;
  /** Opsi yang sudah dijawab salah (dicoret). */
  wrong: number[];
  phase: Phase;
  result: Result | null;
  timer: Timer;
  timerSec: number;
}

export interface KuisState extends Core {
  /** Keadaan sebelum "Kunci jawaban", untuk Batalkan. Hanya satu langkah. */
  prev: Core | null;
}

export type KuisAction =
  | { type: 'pilih'; opsi: number }
  | { type: 'kunci'; now: number }
  | { type: 'lemparKe'; teamId: string; now: number }
  | { type: 'tidakAda' }
  | { type: 'lanjut'; now: number }
  | { type: 'lewati'; now: number }
  | { type: 'batal' }
  | { type: 'timerMulai'; now: number }
  | { type: 'timerJeda'; now: number }
  | { type: 'akhiri' };

export interface KuisContext {
  teams: Team[];
  /** Indeks jawaban benar untuk id soal. */
  correctOf: (id: string) => number;
}

export interface Outcome {
  state: KuisState;
  score?: { teamId: string; points: number; reason: string }[];
  used?: string[];
}

/** Soal yang cocok dengan pengaturan. */
export function filterItems(items: readonly KuisItem[], s: KuisSettings): KuisItem[] {
  return items.filter((i) => (s.level === 'campur' || i.level === s.level) && s.labels.includes(i.label));
}

export function init(items: readonly KuisItem[], settings: KuisSettings, ctx: InitContext): InitResult<KuisState> {
  if (ctx.teams.length === 0) return { ok: false, error: 'Belum ada tim.' };
  const pool = filterItems(items, settings);
  if (pool.length === 0) return { ok: false, error: 'Tidak ada soal yang cocok dengan pilihan ini. Coba level atau kategori lain.' };
  const questionIds = pickFresh(pool.map((i) => i.id), settings.count, ctx.seen, mulberry32(ctx.seed));
  const first = ctx.teams[0].id;
  return {
    ok: true,
    state: {
      ...freshQuestion(first, settings.timerSec),
      questionIds,
      index: 0,
      timerSec: settings.timerSec,
      prev: null,
    },
  };
}

function freshQuestion(teamId: string, timerSec: number) {
  return {
    turnTeamId: teamId,
    answeringTeamId: teamId,
    stealing: false,
    tried: [] as string[],
    chosen: null,
    wrong: [] as number[],
    phase: 'soal' as Phase,
    result: null,
    timer: createTimer(timerSec * 1000),
  };
}

const strip = ({ prev: _prev, ...core }: KuisState): Core => core;
const currentId = (s: KuisState) => s.questionIds[s.index];

function next(s: KuisState, ctx: KuisContext, now: number): KuisState {
  const index = s.index + 1;
  if (index >= s.questionIds.length) return { ...s, index: s.index, phase: 'selesai', prev: null };
  const team = nextTeam(ctx.teams, s.turnTeamId)?.id ?? s.turnTeamId;
  const fresh = freshQuestion(team, s.timerSec);
  return { ...s, ...fresh, index, timer: s.timerSec ? startTimer(fresh.timer, now) : fresh.timer, prev: null };
}

export function reduce(s: KuisState, a: KuisAction, ctx: KuisContext): Outcome {
  switch (a.type) {
    case 'pilih':
      if (s.phase !== 'soal' || s.wrong.includes(a.opsi)) return { state: s };
      return { state: { ...s, chosen: a.opsi } };

    case 'kunci': {
      if (s.phase !== 'soal' || s.chosen === null) return { state: s };
      const prev = strip(s);
      const right = ctx.correctOf(currentId(s)) === s.chosen;
      const timer = pauseTimer(s.timer, a.now);
      if (right) {
        const points = s.stealing ? POIN_LEMPAR : POIN_BENAR;
        return {
          state: { ...s, phase: 'dibuka', timer, result: { teamId: s.answeringTeamId, points }, prev },
          score: [{ teamId: s.answeringTeamId, points, reason: s.stealing ? 'kuis.lempar' : 'kuis.benar' }],
          used: [currentId(s)],
        };
      }
      const tried = [...s.tried, s.answeringTeamId];
      const wrong = [...s.wrong, s.chosen];
      const canSteal = !s.stealing && ctx.teams.some((t) => !tried.includes(t.id));
      return canSteal
        ? { state: { ...s, phase: 'lempar', tried, wrong, chosen: null, timer, prev } }
        : {
            state: { ...s, phase: 'dibuka', tried, wrong, timer, result: { teamId: null, points: 0 }, prev },
            used: [currentId(s)],
          };
    }

    case 'lemparKe':
      if (s.phase !== 'lempar' || s.tried.includes(a.teamId) || !ctx.teams.some((t) => t.id === a.teamId)) return { state: s };
      return { state: { ...s, phase: 'soal', answeringTeamId: a.teamId, stealing: true, chosen: null } };

    case 'tidakAda':
      if (s.phase !== 'lempar') return { state: s };
      return { state: { ...s, phase: 'dibuka', result: { teamId: null, points: 0 } }, used: [currentId(s)] };

    case 'lanjut':
      if (s.phase !== 'dibuka') return { state: s };
      return { state: next(s, ctx, a.now) };

    case 'lewati':
      if (s.phase === 'selesai') return { state: s };
      return { state: next(s, ctx, a.now), used: [currentId(s)] };

    case 'batal':
      return s.prev ? { state: { ...s.prev, prev: null } } : { state: s };

    case 'timerMulai':
      return s.timerSec && s.phase === 'soal' ? { state: { ...s, timer: startTimer(s.timer, a.now) } } : { state: s };
    case 'timerJeda':
      return { state: { ...s, timer: pauseTimer(s.timer, a.now) } };

    case 'akhiri':
      return { state: { ...s, phase: 'selesai', prev: null } };
  }
}

export const maxPoints = (s: KuisSettings) => s.count * POIN_BENAR;
