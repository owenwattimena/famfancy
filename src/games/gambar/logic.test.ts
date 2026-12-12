import { describe, expect, it } from 'vitest';
import type { KataItem } from '../../content/schema';
import type { Player, Team } from '../../core/types';
import { DEFAULT_SETTINGS, init, reduce, type GambarAction, type GambarState } from './logic';

const teams: Team[] = ['A', 'B', 'C'].map((id, i) => ({ id, name: id, colorIndex: i as 0 | 1 | 2, unnamed: 0 }));
const players: Player[] = [
  { id: 'a1', name: 'Dina', teamId: 'A', hasPhone: false },
  { id: 'a2', name: 'Rina', teamId: 'A', hasPhone: false },
];
const items: KataItem[] = ['k1', 'k2', 'k3', 'k4'].map((id) => ({ id, level: 'umum', kata: id, label: 'umum', noPlay: false, reviewed: false }));

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}, t = teams): GambarState {
  const r = init(items, { ...DEFAULT_SETTINGS, ...over }, { season: 'natal', teams: t, players, seen: {}, seed: 1 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}
function play(s: GambarState, actions: GambarAction[], t = teams) {
  const score: { teamId: string; points: number }[] = [];
  for (const a of actions) {
    const o = reduce(s, a, { teams: t, players });
    s = o.state;
    score.push(...(o.score ?? []));
  }
  return { s, score };
}
const toDraw: GambarAction[] = [{ type: 'siap' }, { type: 'buka' }, { type: 'mulai', now: 0 }];

describe('gambar & tebak', () => {
  it('siapkan → giliran → lihat kata → gambar dengan timer', () => {
    const { s } = play(start(), toDraw);
    expect(s.phase).toBe('gambar');
    expect(s.timer.endsAt).toBe(60_000);
    expect(s.drawerId).toBe('a1');
  });

  it('tertebak dalam waktu: +10 untuk tim penggambar', () => {
    const { s, score } = play(start(), [...toDraw, { type: 'tertebak', now: 30_000 }]);
    expect(s.result).toEqual({ teamId: 'A', points: 10, stolen: false });
    expect(score).toEqual([{ teamId: 'A', points: 10, reason: 'gambar.tebak' }]);
  });

  it('waktu habis → tim lain mencuri 10 detik: +5; tim penggambar tidak boleh mencuri', () => {
    let { s } = play(start(), [...toDraw, { type: 'waktuHabis', now: 60_000 }]);
    expect(s.phase).toBe('curi');
    expect(s.timer.endsAt).toBe(70_000);
    expect(play(s, [{ type: 'curi', teamId: 'A', now: 1 }]).s.phase).toBe('curi');
    const r = play(s, [{ type: 'curi', teamId: 'C', now: 1 }]);
    expect(r.score).toEqual([{ teamId: 'C', points: 5, reason: 'gambar.curi' }]);
    s = play(s, [{ type: 'tidakAda', now: 1 }]).s;
    expect(s.result).toEqual({ teamId: null, points: 0, stolen: false });
  });

  it('satu tim saja: waktu habis langsung dibuka', () => {
    const one = [teams[0]];
    expect(play(start({}, one), [...toDraw, { type: 'waktuHabis', now: 1 }], one).s.phase).toBe('dibuka');
  });

  it('salah ketuk Tertebak → kembali menggambar', () => {
    const { s } = play(start(), [...toDraw, { type: 'tertebak', now: 5_000 }, { type: 'batal', now: 6_000 }]);
    expect(s).toMatchObject({ phase: 'gambar', result: null });
  });

  it('giliran pindah tim, penggambar bergiliran, selesai setelah ronde terakhir', () => {
    const turn: GambarAction[] = [{ type: 'buka' }, { type: 'mulai', now: 0 }, { type: 'tertebak', now: 1 }, { type: 'lanjut' }];
    let { s } = play(start({ roundsPerTeam: 1 }), [{ type: 'siap' }, ...turn]);
    expect(s).toMatchObject({ phase: 'giliran', turn: 1 });
    s = play(s, [...turn, ...turn]).s;
    expect(s.phase).toBe('selesai');
  });

  it('kata kurang untuk semua giliran → pesan jelas', () => {
    const r = init(items, { ...DEFAULT_SETTINGS, roundsPerTeam: 2 }, { season: 'natal', teams, players, seen: {}, seed: 1 });
    expect(r).toEqual({ ok: false, error: expect.stringContaining('belum cukup') });
  });
});
