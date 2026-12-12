import { describe, expect, it } from 'vitest';
import { nextTeam, pickPlayer } from './turns';
import type { Player, Team } from './types';

const teams = ['A', 'B', 'C'].map((id, i) => ({ id, name: id, colorIndex: i, unnamed: 0 }) as Team);
const p = (id: string, teamId: string): Player => ({ id, name: id, teamId, hasPhone: false });

describe('turns', () => {
  it('tim berputar dan mulai dari tim pertama', () => {
    expect(nextTeam(teams, null)?.id).toBe('A');
    expect(nextTeam(teams, 'A')?.id).toBe('B');
    expect(nextTeam(teams, 'C')?.id).toBe('A');
    expect(nextTeam([], null)).toBeUndefined();
  });

  it('memilih pemain yang paling jarang maju, semua kebagian', () => {
    const players = [p('x', 'A'), p('y', 'A'), p('z', 'B')];
    const counts: Record<string, number> = {};
    const urutan: string[] = [];
    for (let i = 0; i < 4; i++) {
      const pick = pickPlayer(players, 'A', counts)!;
      urutan.push(pick.id);
      counts[pick.id] = (counts[pick.id] ?? 0) + 1;
    }
    expect(urutan).toEqual(['x', 'y', 'x', 'y']);
  });

  it('tim kecil: anggotanya maju lebih sering, tidak dilewati', () => {
    const players = [p('solo', 'B')];
    expect(pickPlayer(players, 'B', { solo: 5 })?.id).toBe('solo');
  });

  it('tim tanpa nama pemain mengembalikan null', () => {
    expect(pickPlayer([], 'A', {})).toBeNull();
  });
});
