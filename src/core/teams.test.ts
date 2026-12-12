import { describe, expect, it } from 'vitest';
import { autoSplit, headcount, makeTeams } from './teams';
import type { Player } from './types';

let n = 0;
const id = () => `id${++n}`;
const players = (k: number): Player[] =>
  Array.from({ length: k }, (_, i) => ({ id: `p${i}`, name: `P${i}`, teamId: '', hasPhone: false }));

describe('teams', () => {
  it('membuat tim dengan nama musim dan membatasi 1–6', () => {
    expect(makeTeams(3, ['A', 'B', 'C', 'D'], id).map((t) => t.name)).toEqual(['A', 'B', 'C']);
    expect(makeTeams(9, [], id)).toHaveLength(6);
    expect(makeTeams(0, [], id)).toHaveLength(1);
    expect(makeTeams(2, ['A'], id)[1].name).toBe('Tim 2');
  });

  it('bagi otomatis: rata, selisih maksimal 1', () => {
    const teams = makeTeams(3, [], id);
    const hasil = autoSplit(players(11), teams, 99);
    const jumlah = teams.map((t) => hasil.filter((p) => p.teamId === t.id).length).sort();
    expect(jumlah).toEqual([3, 4, 4]);
  });

  it('bagi otomatis dengan seed sama hasilnya sama', () => {
    const teams = makeTeams(2, [], id);
    expect(autoSplit(players(6), teams, 5)).toEqual(autoSplit(players(6), teams, 5));
  });

  it('jumlah orang menghitung anggota tanpa nama', () => {
    const [t] = makeTeams(1, [], id);
    const ps = players(2).map((p) => ({ ...p, teamId: t.id }));
    expect(headcount({ ...t, unnamed: 3 }, ps)).toBe(5);
  });
});
