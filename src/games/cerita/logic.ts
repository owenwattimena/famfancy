import { mulberry32, shuffle } from '../../core/random';
import { createTimer, pauseTimer, startTimer, type Timer } from '../../core/timer';
import type { Player, Team } from '../../core/types';
import type { PembukaItem } from '../../content/schema';
import type { InitContext, InitResult } from '../types';

/**
 * Logika Cerita Bersama, mode Satu HP (PRD G7, USER-FLOW §5 G7). Tanpa skor. Murni: tanpa Svelte.
 *
 *   atur (pilih pembuka, urutan penulis) ──mulai──▶ menulis (satu kalimat per giliran) … ──▶ baca (kalimat per kalimat)
 *   ──▶ bagikan (judul, simpan, gambar/teks) ──tutup──▶ selesai
 */

export const MAX_KALIMAT = 200;

export interface CeritaSettings {
  rounds: 1 | 2;
  /** 0 = tanpa timer. Timer hanya pengingat; giliran tidak dipaksa berakhir. */
  timerSec: 0 | 60;
  /** Saat menulis: hanya kalimat terakhir (default, supaya penuh kejutan) atau seluruh cerita. */
  visible: 'terakhir' | 'semua';
}

export const DEFAULT_SETTINGS: CeritaSettings = { rounds: 1, timerSec: 0, visible: 'terakhir' };

export type Phase = 'atur' | 'menulis' | 'baca' | 'bagikan' | 'selesai';

export interface Penulis {
  id: string;
  name: string;
}

export interface Kalimat {
  /** null = kalimat pembuka. */
  author: string | null;
  text: string;
}

export interface CeritaState {
  phase: Phase;
  /** Tiga pilihan pembuka (teksnya disalin, supaya cerita tetap utuh walau konten berubah). */
  openers: { id: string; text: string }[];
  opener: number;
  writers: Penulis[];
  rounds: number;
  lines: Kalimat[];
  /** Giliran ke berapa (0..writers×rounds). */
  turn: number;
  readIndex: number;
  title: string;
  timer: Timer;
  timerSec: number;
  visible: CeritaSettings['visible'];
  /** Id cerita di daftar tersimpan, setelah disimpan. */
  savedId: string | null;
}

export type CeritaAction =
  | { type: 'gantiPembuka' }
  | { type: 'pindah'; from: number; to: number }
  | { type: 'acak'; seed: number }
  | { type: 'mulai'; now: number }
  | { type: 'tulis'; text: string; now: number }
  | { type: 'lewati'; now: number }
  | { type: 'hapusTerakhir'; now: number }
  | { type: 'baca' }
  | { type: 'bacaLanjut' }
  | { type: 'bacaMundur' }
  | { type: 'judul'; title: string }
  | { type: 'tersimpan'; id: string }
  | { type: 'tutup' }
  | { type: 'timerMulai'; now: number }
  | { type: 'timerJeda'; now: number }
  | { type: 'akhiri' };

/** Penulis: pemain bernama; kalau tim hanya berisi jumlah orang, tim itu menulis bersama. */
export function writersFrom(players: readonly Player[], teams: readonly Team[]): Penulis[] {
  if (players.length) return players.map((p) => ({ id: p.id, name: p.name }));
  return teams.map((t) => ({ id: t.id, name: `Tim ${t.name}` }));
}

export function init(items: readonly PembukaItem[], settings: CeritaSettings, ctx: InitContext): InitResult<CeritaState> {
  if (items.length === 0) return { ok: false, error: 'Kalimat pembuka belum tersedia untuk musim ini.' };
  const writers = writersFrom(ctx.players, ctx.teams);
  if (writers.length === 0) return { ok: false, error: 'Belum ada pemain.' };
  const rand = mulberry32(ctx.seed);
  // Pembuka yang belum pernah dipakai didahulukan.
  const fresh = items.filter((i) => !(i.id in ctx.seen));
  const pool = shuffle(fresh.length >= 3 ? fresh : items, rand);
  return {
    ok: true,
    state: {
      phase: 'atur',
      openers: pool.slice(0, 3).map((i) => ({ id: i.id, text: i.kalimat })),
      opener: 0,
      writers: shuffle(writers, rand),
      rounds: settings.rounds,
      lines: [],
      turn: 0,
      readIndex: 0,
      title: '',
      timer: createTimer(settings.timerSec * 1000),
      timerSec: settings.timerSec,
      visible: settings.visible,
      savedId: null,
    },
  };
}

export const totalTurns = (s: CeritaState) => s.writers.length * s.rounds;
export const currentWriter = (s: CeritaState) => s.writers[s.turn % s.writers.length];

/** Kalimat yang terlihat oleh penulis giliran ini. */
export function visibleLines(s: CeritaState): Kalimat[] {
  return s.visible === 'semua' ? s.lines : s.lines.slice(-1);
}

function freshTimer(s: CeritaState, now: number): Timer {
  const t = createTimer(s.timerSec * 1000);
  return s.timerSec ? startTimer(t, now) : t;
}

function advance(s: CeritaState, lines: Kalimat[], now: number): CeritaState {
  const turn = s.turn + 1;
  if (turn >= totalTurns(s)) return { ...s, lines, turn, phase: 'baca', readIndex: 0, timer: pauseTimer(s.timer, now) };
  return { ...s, lines, turn, timer: freshTimer(s, now) };
}

export function reduce(s: CeritaState, a: CeritaAction): { state: CeritaState; used?: string[] } {
  switch (a.type) {
    case 'gantiPembuka':
      return s.phase === 'atur' ? { state: { ...s, opener: (s.opener + 1) % s.openers.length } } : { state: s };

    case 'pindah': {
      if (s.phase !== 'atur' || a.to < 0 || a.to >= s.writers.length) return { state: s };
      const writers = [...s.writers];
      const [w] = writers.splice(a.from, 1);
      writers.splice(a.to, 0, w);
      return { state: { ...s, writers } };
    }

    case 'acak':
      return s.phase === 'atur' ? { state: { ...s, writers: shuffle(s.writers, mulberry32(a.seed)) } } : { state: s };

    case 'mulai': {
      if (s.phase !== 'atur') return { state: s };
      const o = s.openers[s.opener];
      return {
        state: { ...s, phase: 'menulis', lines: [{ author: null, text: o.text }], turn: 0, timer: freshTimer(s, a.now) },
        used: [o.id],
      };
    }

    case 'tulis': {
      const text = a.text.trim().slice(0, MAX_KALIMAT);
      if (s.phase !== 'menulis' || !text) return { state: s };
      return { state: advance(s, [...s.lines, { author: currentWriter(s).name, text }], a.now) };
    }

    case 'lewati':
      return s.phase === 'menulis' ? { state: advance(s, s.lines, a.now) } : { state: s };

    case 'hapusTerakhir': {
      // Mundur satu giliran (salah ketik / salah kirim). Kalimat pembuka tidak bisa dihapus.
      if (s.phase !== 'menulis' || s.turn === 0) return { state: s };
      const prevWriter = s.writers[(s.turn - 1) % s.writers.length].name;
      const last = s.lines.at(-1);
      const lines = last && last.author === prevWriter && s.lines.length > 1 ? s.lines.slice(0, -1) : s.lines;
      return { state: { ...s, lines, turn: s.turn - 1, timer: freshTimer(s, a.now) } };
    }

    case 'baca':
      return s.phase === 'menulis' ? { state: { ...s, phase: 'baca', readIndex: 0, timer: { ...s.timer, endsAt: null } } } : { state: s };
    case 'bacaLanjut':
      if (s.phase !== 'baca') return { state: s };
      return { state: s.readIndex + 1 >= s.lines.length ? { ...s, phase: 'bagikan' } : { ...s, readIndex: s.readIndex + 1 } };
    case 'bacaMundur':
      return s.phase === 'baca' && s.readIndex > 0 ? { state: { ...s, readIndex: s.readIndex - 1 } } : { state: s };

    case 'judul':
      return s.phase === 'bagikan' ? { state: { ...s, title: a.title.slice(0, 60) } } : { state: s };
    case 'tersimpan':
      return { state: { ...s, savedId: a.id } };
    case 'tutup':
      return s.phase === 'bagikan' ? { state: { ...s, phase: 'selesai' } } : { state: s };

    case 'timerMulai':
      return s.timerSec && s.phase === 'menulis' ? { state: { ...s, timer: startTimer(s.timer, a.now) } } : { state: s };
    case 'timerJeda':
      return { state: { ...s, timer: pauseTimer(s.timer, a.now) } };

    case 'akhiri':
      // Dari jeda: kalau sudah ada kalimat, cerita tetap dibacakan; kalau belum, langsung selesai.
      if (s.phase === 'menulis' && s.lines.length > 1) return { state: { ...s, phase: 'baca', readIndex: 0 } };
      return { state: { ...s, phase: 'selesai' } };
  }
}

/** Cerita sebagai teks biasa, untuk disalin/dibagikan. */
export function storyText(title: string, lines: readonly Kalimat[]): string {
  const body = lines.map((l) => (l.author ? `${l.text} (${l.author})` : l.text)).join('\n');
  return `${title}\n\n${body}\n\n— dibuat bersama di FamFancy`;
}

/** "oleh Oma Ria, Dio, Kak Dina, dan 7 lainnya" */
export function bylineOf(lines: readonly Kalimat[], max = 3): string {
  const names = [...new Set(lines.flatMap((l) => (l.author ? [l.author] : [])))];
  if (names.length === 0) return '';
  if (names.length <= max + 1) return `oleh ${names.slice(0, -1).join(', ')}${names.length > 1 ? ' dan ' : ''}${names.at(-1)}`;
  return `oleh ${names.slice(0, max).join(', ')}, dan ${names.length - max} lainnya`;
}
