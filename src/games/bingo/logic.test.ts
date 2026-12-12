import { describe, expect, it } from 'vitest';
import { bingoWords } from '../../content/load';
import type { Team } from '../../core/types';
import { printCode } from './card';
import { cardOf, DEFAULT_SETTINGS, drawnWords, init, reduce, type BingoAction, type BingoState } from './logic';

const teams: Team[] = [{ id: 'A', name: 'A', colorIndex: 0, unnamed: 2 }];
const current = printCode('natal', bingoWords('natal').map((w) => w.kata));
const ctx = { season: 'natal' as const, teams, players: [], seen: {}, seed: 3 };

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}): BingoState {
  const r = init({ ...DEFAULT_SETTINGS, ...over }, ctx, current);
  if (!r.ok) throw new Error(r.error);
  return r.state;
}
const play = (s: BingoState, actions: BingoAction[]) => actions.reduce((st, a) => reduce(st, a).state, s);

describe('bingo', () => {
  it('kode kosong memakai daftar saat ini; kode diketik bebas format; kode asing ditolak', () => {
    expect(start().code).toBe(current);
    expect(start({ code: current.toLowerCase().replace('-', ' ') }).code).toBe(current);
    expect(init({ ...DEFAULT_SETTINGS, code: 'NTL-2222' }, ctx, current)).toEqual({ ok: false, error: expect.stringContaining('tidak dikenal') });
  });

  it('undi satu per satu tanpa kata kembar; bisa dibatalkan', () => {
    const s = play(start(), Array(5).fill({ type: 'undi' }));
    expect(new Set(drawnWords(s)).size).toBe(5);
    expect(play(s, [{ type: 'batalUndi' }]).drawn).toBe(4);
  });

  it('periksa kartu: belum bingo, lalu sah setelah katanya keluar → +20, kartu sama tidak bisa menang dua kali', () => {
    let s = play(start(), [{ type: 'periksa', number: 7 }]);
    expect(s.check).toMatchObject({ number: 7, win: null });
    // Undi sampai kartu 7 punya satu baris penuh.
    s = play(s, [{ type: 'tutupPeriksa' }]);
    const card = cardOf(s, 7);
    const row0 = card.slice(0, 5) as string[];
    while (!row0.every((w) => drawnWords(s).includes(w))) s = reduce(s, { type: 'undi' }).state;
    s = reduce(s, { type: 'periksa', number: 7 }).state;
    expect(s.check?.win).not.toBeNull();
    const o = reduce(s, { type: 'sah', teamId: 'A' });
    expect(o.score).toEqual([{ teamId: 'A', points: 20, reason: 'bingo.menang' }]);
    const again = reduce(o.state, { type: 'periksa', number: 7 }).state;
    expect(again.check?.already).toBe(true);
    expect(reduce(again, { type: 'sah', teamId: 'A' }).score).toBeUndefined();
  });

  it('mode Bersama: menang tanpa poin; nomor kartu di luar batas diabaikan', () => {
    let s = start({ pattern: 'sudut' });
    expect(reduce(s, { type: 'periksa', number: 0 }).state.check).toBeNull();
    while (s.drawn < s.order.length) s = reduce(s, { type: 'undi' }).state;
    s = reduce(s, { type: 'periksa', number: 3 }).state;
    expect(reduce(s, { type: 'sah', teamId: null }).score).toEqual([]);
  });
});
