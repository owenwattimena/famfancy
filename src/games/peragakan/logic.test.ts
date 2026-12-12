import { describe, expect, it } from 'vitest';
import type { KataItem } from '../../content/schema';
import type { Player, Team } from '../../core/types';
import { DEFAULT_SETTINGS, init, reduce, roundPoints, type PeragakanAction, type PeragakanState } from './logic';

const teams: Team[] = ['A', 'B'].map((id, i) => ({ id, name: id, colorIndex: i as 0 | 1, unnamed: 0 }));
const players: Player[] = [
  { id: 'a1', name: 'Rina', teamId: 'A', hasPhone: false },
  { id: 'a2', name: 'Yosua', teamId: 'A', hasPhone: false },
  { id: 'b1', name: 'Opa', teamId: 'B', hasPhone: false },
];
const kata = (id: string, level: KataItem['level'] = 'umum'): KataItem => ({
  id, level, kata: id, label: 'umum', noPlay: false, reviewed: false, emoji: level === 'anak' ? '⭐' : undefined,
});
const items = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'].map((id) => kata(id));
const ctx = { teams, players };

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}): PeragakanState {
  const r = init(items, { ...DEFAULT_SETTINGS, ...over }, { season: 'natal', teams, players, seen: {}, seed: 1 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

function play(s: PeragakanState, actions: PeragakanAction[]) {
  const score: { teamId: string; points: number }[] = [];
  const used: string[] = [];
  for (const a of actions) {
    const o = reduce(s, a, ctx);
    s = o.state;
    score.push(...(o.score ?? []));
    used.push(...(o.used ?? []));
  }
  return { s, score, used };
}

describe('peragakan', () => {
  it('giliran berurutan per tim, pemeraga dipilih dari tim', () => {
    const s = start();
    expect(s.order).toEqual(['A', 'B', 'A', 'B']);
    expect(s).toMatchObject({ phase: 'giliran', performerId: 'a1' });
    expect(play(s, [{ type: 'gantiPemeraga' }]).s.performerId).toBe('a2');
  });

  it('kata level Anak saja kalau dipilih, dan pesan jelas kalau kurang', () => {
    const r = init(items, { ...DEFAULT_SETTINGS, level: 'anak' }, { season: 'natal', teams, players, seen: {}, seed: 1 });
    expect(r).toEqual({ ok: false, error: expect.stringContaining('belum cukup') });
  });

  it('benar mengambil kata berikutnya, lewati mengembalikan kata ke belakang tumpukan', () => {
    const s0 = start();
    const [w1, w2] = s0.deck;
    const { s } = play(s0, [{ type: 'mulai', now: 0 }, { type: 'benar' }, { type: 'lewati' }]);
    expect(s.results).toEqual([{ id: w1, ok: true }, { id: w2, ok: false }]);
    expect(s.deck.at(-1)).toBe(w2);
    expect(s.skipsLeft).toBe(2);
  });

  it('batas lewati dipatuhi', () => {
    const { s } = play(start({ skipLimit: 1 }), [{ type: 'mulai', now: 0 }, { type: 'lewati' }, { type: 'lewati' }]);
    expect(s.results).toHaveLength(1);
  });

  it('poin baru masuk saat rekap disimpan, setelah koreksi', () => {
    const { s, score, used } = play(start(), [
      { type: 'mulai', now: 0 }, { type: 'benar' }, { type: 'benar' }, { type: 'lewati' },
      { type: 'waktuHabis', now: 60_000 },
    ]);
    expect(s.phase).toBe('rekap');
    expect(score).toEqual([]);
    const fixed = play(s, [{ type: 'koreksi', index: 1 }, { type: 'koreksi', index: 2 }]); // ✓→✗, ✗→✓
    expect(roundPoints(fixed.s)).toBe(20);
    const saved = play(fixed.s, [{ type: 'simpan' }]);
    expect(saved.score).toEqual([{ teamId: 'A', points: 20, reason: 'peragakan.ronde' }]);
    expect(used).toEqual([]);
    expect(saved.used).toEqual([s.results[0].id, s.results[2].id]);
    // Kata yang dikoreksi jadi ✗ kembali ke tumpukan; yang ✓ keluar.
    expect(saved.s.deck).toContain(s.results[1].id);
    expect(saved.s.deck).not.toContain(s.results[2].id);
    expect(saved.s).toMatchObject({ phase: 'giliran', turn: 1, performerId: 'b1', results: [] });
  });

  it('pemeraga bergiliran di dalam tim', () => {
    const one = [{ type: 'mulai', now: 0 }, { type: 'waktuHabis', now: 1 }, { type: 'simpan' }] as PeragakanAction[];
    const { s } = play(start(), [...one, ...one]);
    expect(s).toMatchObject({ turn: 2, performerId: 'a2' });
  });

  it('tumpukan habis mengakhiri ronde lebih cepat', () => {
    const { s } = play(start(), [{ type: 'mulai', now: 0 }, ...Array(6).fill({ type: 'benar' })]);
    expect(s.phase).toBe('rekap');
    expect(s.deck).toEqual([]);
  });

  it('giliran terakhir disimpan → selesai; tim tanpa poin tidak dicatat', () => {
    const one = [{ type: 'mulai', now: 0 }, { type: 'waktuHabis', now: 1 }, { type: 'simpan' }] as PeragakanAction[];
    const { s, score } = play(start({ roundsPerTeam: 1 }), [...one, ...one]);
    expect(s.phase).toBe('selesai');
    expect(score).toEqual([]);
  });

  it('lewati giliran lewat jeda: tanpa poin, kata ✓ kembali ke tumpukan', () => {
    const s0 = start();
    const { s, score } = play(s0, [{ type: 'mulai', now: 0 }, { type: 'benar' }, { type: 'lewatiGiliran' }]);
    expect(score).toEqual([]);
    expect(s.deck).toHaveLength(6);
    expect(s).toMatchObject({ phase: 'giliran', turn: 1 });
  });
});
