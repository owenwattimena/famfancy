import { describe, expect, it } from 'vitest';
import type { TokohItem } from '../../content/schema';
import type { Player, Team } from '../../core/types';
import { DEFAULT_SETTINGS, init, pointsFor, reduce, type SiapakahAction, type SiapakahState } from './logic';

const teams: Team[] = ['A', 'B'].map((id, i) => ({ id, name: id, colorIndex: i as 0 | 1, unnamed: 0 }));
const players: Player[] = [{ id: 'b1', name: 'Opa Yan', teamId: 'B', hasPhone: false }];
const tokoh = (id: string): TokohItem => ({
  id, jenis: 'tokoh', nama: id, emoji: '👤', petunjuk: ['satu.', 'dua..', 'tiga.'], penjelasan: 'Penjelasan.',
  label: 'umum', noPlay: false, reviewed: false,
});
const items = ['t1', 't2', 't3'].map(tokoh);
const ctx = { teams, players };

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}): SiapakahState {
  const r = init(items, { ...DEFAULT_SETTINGS, ...over }, { season: 'natal', teams, players, seen: {}, seed: 1 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

function play(s: SiapakahState, actions: SiapakahAction[]) {
  const score: { teamId: string; points: number }[] = [];
  for (const a of actions) {
    const o = reduce(s, a, ctx);
    s = o.state;
    score.push(...(o.score ?? []));
  }
  return { s, score };
}

const ask = (n: number): SiapakahAction[] => Array(n).fill({ type: 'tanya' });
const open: SiapakahAction[] = [{ type: 'tunjukkan' }, { type: 'tutup', now: 0 }];

describe('siapakah aku', () => {
  it('poin turun sesuai jumlah pertanyaan dan petunjuk', () => {
    expect([pointsFor(0, 0), pointsFor(5, 0), pointsFor(6, 0), pointsFor(10, 0), pointsFor(11, 0), pointsFor(20, 0)]).toEqual([20, 20, 15, 15, 10, 10]);
    expect(pointsFor(3, 1)).toBe(15);
    expect(pointsFor(15, 3)).toBe(0);
  });

  it('tertebak dalam 7 pertanyaan dengan 1 petunjuk: +10 untuk tim penebak', () => {
    const { s, score } = play(start(), [...open, ...ask(7), { type: 'petunjuk' }, { type: 'tertebak', now: 1 }]);
    expect(s).toMatchObject({ phase: 'dibuka', result: { guessed: true, points: 10 } });
    expect(score).toEqual([{ teamId: 'A', points: 10, reason: 'siapakah.tertebak' }]);
  });

  it('penghitung tidak lewat batas dan bisa dikurangi', () => {
    const { s } = play(start({ limit: 10 }), [...open, ...ask(12), { type: 'kurangi' }]);
    expect(s.questions).toBe(9);
  });

  it('menyerah: 0 poin, tanpa catatan skor', () => {
    const { s, score } = play(start(), [...open, { type: 'menyerah', now: 1 }]);
    expect(s.result).toEqual({ guessed: false, points: 0 });
    expect(score).toEqual([]);
  });

  it('salah ketuk Tertebak bisa dibatalkan, kembali ke layar tanya', () => {
    const { s } = play(start(), [...open, ...ask(3), { type: 'tertebak', now: 1 }, { type: 'batal', now: 2 }]);
    expect(s).toMatchObject({ phase: 'tanya', questions: 3, result: null, prev: null });
  });

  it('giliran pindah tim; tim tanpa nama tidak punya penebak; selesai setelah putaran terakhir', () => {
    const s0 = start();
    expect(s0.guesserId).toBeNull();
    const a = play(s0, [...open, { type: 'menyerah', now: 1 }, { type: 'lanjut' }]).s;
    expect(a).toMatchObject({ phase: 'giliran', turn: 1, guesserId: 'b1', questions: 0 });
    const b = play(a, [...open, { type: 'menyerah', now: 1 }, { type: 'lanjut' }]).s;
    expect(b.phase).toBe('selesai');
  });

  it('identitas tidak cukup untuk semua giliran → pesan jelas', () => {
    const r = init(items, { ...DEFAULT_SETTINGS, roundsPerTeam: 2 }, { season: 'natal', teams, players, seen: {}, seed: 1 });
    expect(r).toEqual({ ok: false, error: expect.stringContaining('belum cukup') });
  });
});
