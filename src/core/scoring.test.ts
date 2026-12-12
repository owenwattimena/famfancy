import { describe, expect, it } from 'vitest';
import { bersamaTarget, pointsInRun, recap, standings, totals } from './scoring';
import type { GameRun, ScoreEvent, Team } from './types';

const team = (id: string, colorIndex: 0 | 1 | 2): Team => ({ id, name: id, colorIndex, unnamed: 0 });
const ev = (teamId: string, points: number, gameRunId: string | null = 'r1'): ScoreEvent => ({
  id: Math.random().toString(),
  gameRunId,
  teamId,
  points,
  reason: 'tes',
  at: 0,
});
const teams = [team('A', 0), team('B', 1), team('C', 2)];

describe('scoring', () => {
  it('total = jumlah catatan, termasuk poin negatif', () => {
    expect(totals({ teams, log: [ev('A', 10), ev('A', -5), ev('B', 7)] })).toEqual({ A: 5, B: 7, C: 0 });
  });

  it('mengabaikan catatan tim yang sudah dihapus', () => {
    expect(totals({ teams: [team('A', 0)], log: [ev('X', 10)] })).toEqual({ A: 0 });
  });

  it('peringkat dengan poin sama mendapat peringkat sama', () => {
    const s = standings({ teams, log: [ev('A', 10), ev('B', 10), ev('C', 5)] });
    expect(s.map((x) => [x.team.id, x.rank])).toEqual([
      ['A', 1],
      ['B', 1],
      ['C', 3],
    ]);
  });

  it('menghitung tantangan berhasil dari poin positif saja', () => {
    const s = standings({ teams, log: [ev('A', 10), ev('A', 10), ev('A', -5)] });
    expect(s[0].wins).toBe(2);
  });

  it('poin per game dan rekap', () => {
    const log = [ev('A', 10, 'r1'), ev('A', 5, 'r2'), ev('B', 3, 'r2'), ev('A', 2, null)];
    expect(pointsInRun(log, 'r2')).toEqual({ A: 5, B: 3 });
    const runs = [{ id: 'r1', gameId: 'kuis' }, { id: 'r2', gameId: 'emoji' }] as GameRun[];
    expect(recap({ runs, log })).toEqual({ A: { kuis: 10, emoji: 5 }, B: { emoji: 3 } });
  });

  it('target Bersama: 70% dari maksimal, dibulatkan ke puluhan, atau pilihan host', () => {
    const runs = [{ maxPoints: 100 }, { maxPoints: 80 }] as GameRun[];
    expect(bersamaTarget({ runs })).toBe(130);
    expect(bersamaTarget({ runs, bersamaTarget: 50 })).toBe(50);
    expect(bersamaTarget({ runs: [] })).toBe(10);
  });
});
